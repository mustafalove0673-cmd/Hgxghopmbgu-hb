import fs from 'node:fs/promises';
import path from 'node:path';
import {
  DEFAULT_200_SKILLS,
  DEFAULT_BUTTON_PATTERNS,
  SKILL_PRESETS,
} from './catalog/index.ts';
import {
  compileActiveSkillsBundle,
  computeSystemSummary,
  filterSkills,
  isValidCategory,
  isValidSlug,
  renderSkillMarkdown,
  resolveSafeSkillPath,
  slugifyTurkish,
  syncFrontmatterActiveFlag,
  validateCreateSkillPayload,
  type CreateSkillPayload,
  type SkillFilterInput,
} from './skillLogic.ts';
import type {
  ButtonPatternSpec,
  SkillCategoryId,
  SkillDefinition,
  SkillDetail,
  SystemSummary,
} from '../shared/types.ts';

interface RegistrySnapshot {
  version: number;
  installedAt: string;
  updatedAt: string;
  skills: SkillDefinition[];
  buttons: ButtonPatternSpec[];
}

export class SkillStore {
  private readonly projectRoot: string;
  private readonly skillsRootDir: string;
  private readonly dataDir: string;
  private readonly registryPath: string;

  private skills: SkillDefinition[] = [];
  private buttons: ButtonPatternSpec[] = [];
  private installedAt: string = new Date().toISOString();
  private initialized = false;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(projectRoot: string = process.cwd()) {
    this.projectRoot = path.resolve(projectRoot);
    this.skillsRootDir = path.join(this.projectRoot, 'installed_skills');
    this.dataDir = path.join(this.projectRoot, 'data');
    this.registryPath = path.join(this.dataDir, 'skill-registry.json');
  }

  private enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
    const result = this.writeQueue.then(task, task);
    this.writeQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private async persistRegistry(): Promise<void> {
    await fs.mkdir(this.dataDir, { recursive: true });
    const snapshot: RegistrySnapshot = {
      version: 1,
      installedAt: this.installedAt,
      updatedAt: new Date().toISOString(),
      skills: this.skills,
      buttons: this.buttons,
    };
    const tmpPath = `${this.registryPath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(snapshot, null, 2), 'utf8');
    await fs.rename(tmpPath, this.registryPath);
  }

  private async fileExists(targetPath: string): Promise<boolean> {
    try {
      await fs.access(targetPath);
      return true;
    } catch {
      return false;
    }
  }

  private async ensureSkillMarkdownOnDisk(skill: SkillDefinition): Promise<void> {
    const absPath = resolveSafeSkillPath(this.skillsRootDir, skill.category, skill.slug);
    const exists = await this.fileExists(absPath);
    if (!exists) {
      await fs.mkdir(path.dirname(absPath), { recursive: true });
      await fs.writeFile(absPath, renderSkillMarkdown(skill), 'utf8');
    }
  }

  private async syncSkillFrontmatterOnDisk(skill: SkillDefinition): Promise<void> {
    const absPath = resolveSafeSkillPath(this.skillsRootDir, skill.category, skill.slug);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    if (await this.fileExists(absPath)) {
      const existing = await fs.readFile(absPath, 'utf8');
      const updated = syncFrontmatterActiveFlag(existing, skill.active, skill.updatedAt);
      await fs.writeFile(absPath, updated, 'utf8');
    } else {
      await fs.writeFile(absPath, renderSkillMarkdown(skill), 'utf8');
    }
  }

  async init(): Promise<void> {
    if (this.initialized) return;

    await fs.mkdir(this.skillsRootDir, { recursive: true });
    await fs.mkdir(this.dataDir, { recursive: true });

    let loaded: RegistrySnapshot | null = null;
    if (await this.fileExists(this.registryPath)) {
      try {
        const raw = await fs.readFile(this.registryPath, 'utf8');
        const parsed = JSON.parse(raw) as RegistrySnapshot;
        if (Array.isArray(parsed.skills) && Array.isArray(parsed.buttons)) {
          loaded = parsed;
        }
      } catch {
        loaded = null;
      }
    }

    if (loaded) {
      this.installedAt = loaded.installedAt || new Date().toISOString();
      const bySlug = new Map(loaded.skills.map((s) => [s.slug, s]));
      const merged: SkillDefinition[] = DEFAULT_200_SKILLS.map((seed) => {
        const existing = bySlug.get(seed.slug);
        return existing ? { ...seed, active: existing.active, updatedAt: existing.updatedAt } : { ...seed };
      });
      const defaultSlugs = new Set(DEFAULT_200_SKILLS.map((s) => s.slug));
      for (const existing of loaded.skills) {
        if (!defaultSlugs.has(existing.slug) && isValidSlug(existing.slug) && isValidCategory(existing.category)) {
          merged.push(existing);
        }
      }
      this.skills = merged;

      const btnById = new Map(loaded.buttons.map((b) => [b.id, b]));
      this.buttons = DEFAULT_BUTTON_PATTERNS.map((seed) => {
        const existing = btnById.get(seed.id);
        return existing
          ? {
              ...seed,
              active: existing.active,
              invocations: typeof existing.invocations === 'number' ? existing.invocations : 0,
              lastTestedAt: existing.lastTestedAt ?? null,
            }
          : { ...seed };
      });
    } else {
      this.skills = DEFAULT_200_SKILLS.map((s) => ({ ...s }));
      this.buttons = DEFAULT_BUTTON_PATTERNS.map((b) => ({ ...b }));
    }

    // Install and verify every SKILL.md on disk in parallel batches
    const batchSize = 25;
    for (let i = 0; i < this.skills.length; i += batchSize) {
      const slice = this.skills.slice(i, i + batchSize);
      await Promise.all(slice.map((skill) => this.ensureSkillMarkdownOnDisk(skill)));
    }

    await this.persistRegistry();
    this.initialized = true;
  }

  private async auditDiskSyncedSlugs(): Promise<Set<string>> {
    const synced = new Set<string>();
    const checks = await Promise.all(
      this.skills.map(async (skill) => {
        try {
          const absPath = resolveSafeSkillPath(this.skillsRootDir, skill.category, skill.slug);
          return (await this.fileExists(absPath)) ? skill.slug : null;
        } catch {
          return null;
        }
      }),
    );
    for (const slug of checks) {
      if (slug) synced.add(slug);
    }
    return synced;
  }

  async getSummary(): Promise<SystemSummary> {
    await this.init();
    const diskSet = await this.auditDiskSyncedSlugs();
    return computeSystemSummary(this.skills, this.buttons, diskSet);
  }

  async listSkills(filter: SkillFilterInput = {}): Promise<SkillDefinition[]> {
    await this.init();
    return filterSkills(this.skills, filter);
  }

  async getSkillDetail(slug: string): Promise<SkillDetail | null> {
    await this.init();
    if (!isValidSlug(slug)) return null;
    const skill = this.skills.find((s) => s.slug === slug);
    if (!skill) return null;

    const absPath = resolveSafeSkillPath(this.skillsRootDir, skill.category, skill.slug);
    const diskExists = await this.fileExists(absPath);
    const markdown = diskExists ? await fs.readFile(absPath, 'utf8') : renderSkillMarkdown(skill);

    return {
      ...skill,
      markdown,
      diskExists,
    };
  }

  async toggleSkill(slug: string, explicitActive?: boolean): Promise<{ skill: SkillDefinition; summary: SystemSummary } | null> {
    await this.init();
    if (!isValidSlug(slug)) return null;

    return this.enqueueWrite(async () => {
      const idx = this.skills.findIndex((s) => s.slug === slug);
      if (idx === -1) return null;

      const current = this.skills[idx];
      const nextActive = typeof explicitActive === 'boolean' ? explicitActive : !current.active;
      const updated: SkillDefinition = {
        ...current,
        active: nextActive,
        updatedAt: new Date().toISOString(),
      };
      this.skills[idx] = updated;

      await this.syncSkillFrontmatterOnDisk(updated);
      await this.persistRegistry();
      const summary = await this.getSummary();
      return { skill: updated, summary };
    });
  }

  async updateSkillMarkdown(slug: string, markdown: string): Promise<SkillDetail | null> {
    await this.init();
    if (!isValidSlug(slug)) return null;

    return this.enqueueWrite(async () => {
      const idx = this.skills.findIndex((s) => s.slug === slug);
      if (idx === -1) return null;

      const current = this.skills[idx];
      const updatedAt = new Date().toISOString();
      const syncedMarkdown = syncFrontmatterActiveFlag(markdown, current.active, updatedAt);
      const absPath = resolveSafeSkillPath(this.skillsRootDir, current.category, current.slug);

      await fs.mkdir(path.dirname(absPath), { recursive: true });
      await fs.writeFile(absPath, syncedMarkdown, 'utf8');

      const updated: SkillDefinition = {
        ...current,
        updatedAt,
      };
      this.skills[idx] = updated;
      await this.persistRegistry();

      return {
        ...updated,
        markdown: syncedMarkdown,
        diskExists: true,
      };
    });
  }

  async createSkill(payload: CreateSkillPayload): Promise<
    | { ok: true; skill: SkillDetail; summary: SystemSummary }
    | { ok: false; error: string; status: number }
  > {
    await this.init();
    const validation = validateCreateSkillPayload(payload);
    if (!validation.valid) {
      return { ok: false, error: validation.error, status: 400 };
    }

    const data = validation.data;
    const baseSlug = slugifyTurkish(data.name);
    if (!isValidSlug(baseSlug)) {
      return {
        ok: false,
        error: 'Skill adından geçerli bir dosya adı (slug) üretilemedi. En az 3 harf/rakam girin.',
        status: 400,
      };
    }

    return this.enqueueWrite(async () => {
      let candidateSlug = baseSlug;
      let suffix = 2;
      while (this.skills.some((s) => s.slug === candidateSlug)) {
        candidateSlug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }

      const customCount = this.skills.filter((s) => s.isCustom).length + 1;
      const code = `CS-${String(customCount).padStart(2, '0')}`;
      const now = new Date().toISOString();

      const newSkill: SkillDefinition = {
        id: `${data.category}__${candidateSlug}`,
        slug: candidateSlug,
        code,
        name: data.name,
        englishName: data.englishName,
        category: data.category,
        impact: data.impact,
        summary: data.summary,
        lineage: 'Kullanıcı Özel Kurulumu (Kanon Skill OS)',
        rules: data.rules,
        antiPatterns: data.antiPatterns,
        codePattern: data.codePattern,
        checklist: [
          'Kural üretim ortamında doğrulandı mı?',
          'SKILL.md dosyası aktif paketle senkron mu?',
        ],
        active: true,
        isCustom: true,
        filePath: `installed_skills/${data.category}/${candidateSlug}/SKILL.md`,
        updatedAt: now,
      };

      const absPath = resolveSafeSkillPath(this.skillsRootDir, newSkill.category, newSkill.slug);
      const markdown = renderSkillMarkdown(newSkill);
      await fs.mkdir(path.dirname(absPath), { recursive: true });
      await fs.writeFile(absPath, markdown, 'utf8');

      this.skills.unshift(newSkill);
      await this.persistRegistry();
      const summary = await this.getSummary();

      return {
        ok: true,
        skill: {
          ...newSkill,
          markdown,
          diskExists: true,
        },
        summary,
      };
    });
  }

  async deleteSkill(slug: string): Promise<
    | { ok: true; summary: SystemSummary }
    | { ok: false; error: string; status: number }
  > {
    await this.init();
    if (!isValidSlug(slug)) {
      return { ok: false, error: 'Geçersiz skill slug formatı.', status: 400 };
    }

    return this.enqueueWrite(async () => {
      const idx = this.skills.findIndex((s) => s.slug === slug);
      if (idx === -1) {
        return { ok: false, error: 'Skill bulunamadı.', status: 404 };
      }

      const target = this.skills[idx];
      if (!target.isCustom) {
        return {
          ok: false,
          error: 'Çekirdek 200 skill silinemez; bunun yerine pasifleştirebilirsiniz.',
          status: 403,
        };
      }

      const absFile = resolveSafeSkillPath(this.skillsRootDir, target.category, target.slug);
      const skillDir = path.dirname(absFile);
      if (skillDir.startsWith(this.skillsRootDir + path.sep)) {
        await fs.rm(skillDir, { recursive: true, force: true });
      }

      this.skills.splice(idx, 1);
      await this.persistRegistry();
      const summary = await this.getSummary();
      return { ok: true, summary };
    });
  }

  async bulkToggle(
    category: SkillCategoryId | 'all',
    active: boolean,
  ): Promise<{ affected: number; skills: SkillDefinition[]; summary: SystemSummary }> {
    await this.init();

    return this.enqueueWrite(async () => {
      const now = new Date().toISOString();
      const affectedList: SkillDefinition[] = [];

      this.skills = this.skills.map((skill) => {
        if (category === 'all' || skill.category === category) {
          if (skill.active !== active) {
            const updated = { ...skill, active, updatedAt: now };
            affectedList.push(updated);
            return updated;
          }
        }
        return skill;
      });

      const batchSize = 25;
      for (let i = 0; i < affectedList.length; i += batchSize) {
        await Promise.all(
          affectedList.slice(i, i + batchSize).map((s) => this.syncSkillFrontmatterOnDisk(s)),
        );
      }

      await this.persistRegistry();
      const summary = await this.getSummary();
      return { affected: affectedList.length, skills: this.skills, summary };
    });
  }

  async applyPreset(
    presetId: string,
  ): Promise<{ presetName: string; skills: SkillDefinition[]; summary: SystemSummary } | null> {
    await this.init();
    const preset = SKILL_PRESETS.find((p) => p.id === presetId);
    if (!preset) return null;

    return this.enqueueWrite(async () => {
      const now = new Date().toISOString();
      const activeCats = preset.categories === 'all' ? null : new Set(preset.categories);
      const changed: SkillDefinition[] = [];

      this.skills = this.skills.map((skill) => {
        const nextActive = activeCats === null ? true : activeCats.has(skill.category);
        if (skill.active !== nextActive) {
          const updated = { ...skill, active: nextActive, updatedAt: now };
          changed.push(updated);
          return updated;
        }
        return skill;
      });

      const batchSize = 25;
      for (let i = 0; i < changed.length; i += batchSize) {
        await Promise.all(
          changed.slice(i, i + batchSize).map((s) => this.syncSkillFrontmatterOnDisk(s)),
        );
      }

      await this.persistRegistry();
      const summary = await this.getSummary();
      return { presetName: preset.name, skills: this.skills, summary };
    });
  }

  async listButtons(): Promise<ButtonPatternSpec[]> {
    await this.init();
    return this.buttons;
  }

  async testButton(id: string): Promise<{ button: ButtonPatternSpec; summary: SystemSummary } | null> {
    await this.init();
    return this.enqueueWrite(async () => {
      const idx = this.buttons.findIndex((b) => b.id === id);
      if (idx === -1) return null;

      const updated: ButtonPatternSpec = {
        ...this.buttons[idx],
        invocations: this.buttons[idx].invocations + 1,
        lastTestedAt: new Date().toISOString(),
      };
      this.buttons[idx] = updated;
      await this.persistRegistry();
      const summary = await this.getSummary();
      return { button: updated, summary };
    });
  }

  async toggleButton(id: string): Promise<{ button: ButtonPatternSpec; summary: SystemSummary } | null> {
    await this.init();
    return this.enqueueWrite(async () => {
      const idx = this.buttons.findIndex((b) => b.id === id);
      if (idx === -1) return null;

      const updated: ButtonPatternSpec = {
        ...this.buttons[idx],
        active: !this.buttons[idx].active,
      };
      this.buttons[idx] = updated;
      await this.persistRegistry();
      const summary = await this.getSummary();
      return { button: updated, summary };
    });
  }

  async exportActiveBundle(): Promise<{
    markdown: string;
    activeSkillsCount: number;
    totalSkillsCount: number;
    activeButtonsCount: number;
    byteLength: number;
  }> {
    await this.init();
    const activeSkills = this.skills.filter((s) => s.active);
    const markdownBySlug = new Map<string, string>();

    const batchSize = 25;
    for (let i = 0; i < activeSkills.length; i += batchSize) {
      const slice = activeSkills.slice(i, i + batchSize);
      await Promise.all(
        slice.map(async (skill) => {
          const absPath = resolveSafeSkillPath(this.skillsRootDir, skill.category, skill.slug);
          if (await this.fileExists(absPath)) {
            const raw = await fs.readFile(absPath, 'utf8');
            markdownBySlug.set(skill.slug, raw);
          }
        }),
      );
    }

    const markdown = compileActiveSkillsBundle(this.skills, markdownBySlug, this.buttons);
    return {
      markdown,
      activeSkillsCount: activeSkills.length,
      totalSkillsCount: this.skills.length,
      activeButtonsCount: this.buttons.filter((b) => b.active).length,
      byteLength: Buffer.byteLength(markdown, 'utf8'),
    };
  }
}
