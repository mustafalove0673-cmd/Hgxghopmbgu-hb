import path from 'node:path';
import type {
  ButtonPatternSpec,
  CategoryBreakdown,
  SkillCategoryId,
  SkillDefinition,
  SkillImpactLevel,
  SystemSummary,
} from '../shared/types.ts';
import { SKILL_CATEGORIES, SKILL_PRESETS } from './catalog/categories.ts';

export const VALID_CATEGORY_IDS = new Set<SkillCategoryId>(
  SKILL_CATEGORIES.map((c) => c.id),
);

export const VALID_IMPACT_LEVELS = new Set<SkillImpactLevel>([
  'Kritik',
  'Yüksek',
  'Standart',
]);

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,78}[a-z0-9]$/;

export function slugifyTurkish(input: string): string {
  const map: Record<string, string> = {
    ç: 'c',
    Ç: 'c',
    ğ: 'g',
    Ğ: 'g',
    ı: 'i',
    I: 'i',
    İ: 'i',
    ö: 'o',
    Ö: 'o',
    ş: 's',
    Ş: 's',
    ü: 'u',
    Ü: 'u',
  };

  const replaced = input
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 76);

  return replaced;
}

export function isValidSlug(slug: string): boolean {
  return typeof slug === 'string' && SLUG_REGEX.test(slug);
}

export function isValidCategory(category: string): category is SkillCategoryId {
  return VALID_CATEGORY_IDS.has(category as SkillCategoryId);
}

export function resolveSafeSkillPath(
  skillsRootDir: string,
  category: SkillCategoryId,
  slug: string,
): string {
  if (!isValidCategory(category)) {
    throw new Error('Geçersiz skill kategorisi.');
  }
  if (!isValidSlug(slug)) {
    throw new Error('Geçersiz skill slug formatı.');
  }
  const baseDir = path.resolve(skillsRootDir);
  const targetFile = path.resolve(baseDir, category, slug, 'SKILL.md');
  if (!targetFile.startsWith(baseDir + path.sep)) {
    throw new Error('Dizin sınırı aşımı engellendi.');
  }
  return targetFile;
}

export function renderSkillMarkdown(skill: SkillDefinition): string {
  const categoryMeta = SKILL_CATEGORIES.find((c) => c.id === skill.category);
  const categoryLabel = categoryMeta ? `${categoryMeta.name} (${categoryMeta.englishName})` : skill.category;

  const rulesBlock = skill.rules.map((r, i) => `${i + 1}. ${r}`).join('\n');
  const antiBlock = skill.antiPatterns.map((a) => `- ${a}`).join('\n');
  const checkBlock = skill.checklist.map((c) => `- [x] ${c}`).join('\n');

  return [
    '---',
    `name: "${skill.slug}"`,
    `code: "${skill.code}"`,
    `title: "${skill.name.replace(/"/g, '\\"')}"`,
    `category: "${skill.category}"`,
    `impact: "${skill.impact}"`,
    `active: ${skill.active ? 'true' : 'false'}`,
    `lineage: "${skill.lineage.replace(/"/g, '\\"')}"`,
    `updatedAt: "${skill.updatedAt}"`,
    '---',
    '',
    `# ${skill.code} · ${skill.name}`,
    '',
    `> ${skill.englishName} — ${categoryLabel}`,
    '',
    '## Amaç ve İlke',
    '',
    skill.summary,
    '',
    '## Uygulama Kuralları',
    '',
    rulesBlock,
    '',
    '## Yasaklanan Anti-Pattern Kalıpları',
    '',
    antiBlock,
    '',
    '## Üretim Kodu ve Kalıp',
    '',
    '```tsx',
    skill.codePattern,
    '```',
    '',
    '## Doğrulama Kontrol Listesi',
    '',
    checkBlock,
    '',
  ].join('\n');
}

export function syncFrontmatterActiveFlag(markdown: string, active: boolean, updatedAt: string): string {
  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    return markdown;
  }

  let body = fmMatch[1];
  if (/^active:\s*(true|false)\s*$/m.test(body)) {
    body = body.replace(/^active:\s*(true|false)\s*$/m, `active: ${active ? 'true' : 'false'}`);
  } else {
    body += `\nactive: ${active ? 'true' : 'false'}`;
  }

  if (/^updatedAt:\s*".*"\s*$/m.test(body)) {
    body = body.replace(/^updatedAt:\s*".*"\s*$/m, `updatedAt: "${updatedAt}"`);
  }

  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---/, `---\n${body}\n---`);
}

export interface SkillFilterInput {
  category?: string;
  status?: 'all' | 'active' | 'inactive';
  search?: string;
  impact?: string;
}

export function filterSkills(
  skills: SkillDefinition[],
  filter: SkillFilterInput,
): SkillDefinition[] {
  const query = (filter.search ?? '').trim().toLocaleLowerCase('tr-TR');

  return skills.filter((skill) => {
    if (filter.category && filter.category !== 'all' && skill.category !== filter.category) {
      return false;
    }
    if (filter.status === 'active' && !skill.active) {
      return false;
    }
    if (filter.status === 'inactive' && skill.active) {
      return false;
    }
    if (filter.impact && filter.impact !== 'all' && skill.impact !== filter.impact) {
      return false;
    }
    if (query.length > 0) {
      const haystack = `${skill.code} ${skill.name} ${skill.englishName} ${skill.slug} ${skill.summary} ${skill.lineage}`.toLocaleLowerCase('tr-TR');
      return haystack.includes(query);
    }
    return true;
  });
}

export function computeSystemSummary(
  skills: SkillDefinition[],
  buttons: ButtonPatternSpec[],
  diskSyncedSlugs: Set<string>,
): SystemSummary {
  const categories: CategoryBreakdown[] = SKILL_CATEGORIES.map((cat) => {
    const inCat = skills.filter((s) => s.category === cat.id);
    return {
      id: cat.id,
      order: cat.order,
      name: cat.name,
      englishName: cat.englishName,
      description: cat.description,
      total: inCat.length,
      active: inCat.filter((s) => s.active).length,
      diskSynced: inCat.filter((s) => diskSyncedSlugs.has(s.slug)).length,
    };
  });

  const activeSkills = skills.filter((s) => s.active).length;
  const diskSyncedFiles = skills.filter((s) => diskSyncedSlugs.has(s.slug)).length;
  const customSkills = skills.filter((s) => s.isCustom).length;
  const activeButtons = buttons.filter((b) => b.active).length;
  const totalButtonTests = buttons.reduce((sum, b) => sum + b.invocations, 0);

  return {
    totalSkills: skills.length,
    activeSkills,
    diskSyncedFiles,
    customSkills,
    totalButtons: buttons.length,
    activeButtons,
    totalButtonTests,
    categories,
    presets: SKILL_PRESETS,
    generatedAt: new Date().toISOString(),
  };
}

export function compileActiveSkillsBundle(
  skills: SkillDefinition[],
  markdownBySlug: Map<string, string>,
  buttons: ButtonPatternSpec[],
): string {
  const activeSkills = skills.filter((s) => s.active);
  const activeButtons = buttons.filter((b) => b.active);

  const lines: string[] = [
    '# Kanon Skill OS — Aktif Üretim Anayasası ve Skill Paketi',
    '',
    `- Toplam Aktif Skill: ${activeSkills.length} / ${skills.length}`,
    `- Aktif Buton Mimarisi: ${activeButtons.length} / ${buttons.length}`,
    `- Derleme Zamanı: ${new Date().toISOString()}`,
    '',
    '## Kategori Özeti',
    '',
  ];

  for (const cat of SKILL_CATEGORIES) {
    const catActive = activeSkills.filter((s) => s.category === cat.id);
    const catTotal = skills.filter((s) => s.category === cat.id).length;
    lines.push(`- ${String(cat.order).padStart(2, '0')}. ${cat.name} (${cat.englishName}): ${catActive.length} / ${catTotal} aktif`);
  }

  lines.push('', '---', '');

  for (const cat of SKILL_CATEGORIES) {
    const catActive = activeSkills.filter((s) => s.category === cat.id);
    if (catActive.length === 0) continue;

    lines.push(`## ${String(cat.order).padStart(2, '0')}. ${cat.name} (${catActive.length} Aktif Skill)`, '');
    for (const skill of catActive) {
      const raw = markdownBySlug.get(skill.slug);
      if (raw) {
        const withoutFrontmatter = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').trim();
        lines.push(withoutFrontmatter, '', '---', '');
      } else {
        lines.push(`### ${skill.code} · ${skill.name}`, '', skill.summary, '', '---', '');
      }
    }
  }

  lines.push('## Aktif Buton Sistemi Mimarileri', '');
  for (const btn of activeButtons) {
    lines.push(`- **${btn.code} · ${btn.name}** (${btn.timingSpec}): ${btn.principle}`);
  }
  lines.push('');

  return lines.join('\n');
}

export interface CreateSkillPayload {
  name?: unknown;
  englishName?: unknown;
  category?: unknown;
  impact?: unknown;
  summary?: unknown;
  rules?: unknown;
  antiPatterns?: unknown;
  codePattern?: unknown;
}

export function validateCreateSkillPayload(payload: CreateSkillPayload): {
  valid: true;
  data: {
    name: string;
    englishName: string;
    category: SkillCategoryId;
    impact: SkillImpactLevel;
    summary: string;
    rules: string[];
    antiPatterns: string[];
    codePattern: string;
  };
} | {
  valid: false;
  error: string;
} {
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const englishName = typeof payload.englishName === 'string' ? payload.englishName.trim() : '';
  const category = typeof payload.category === 'string' ? payload.category.trim() : '';
  const impact = typeof payload.impact === 'string' ? payload.impact.trim() : 'Yüksek';
  const summary = typeof payload.summary === 'string' ? payload.summary.trim() : '';
  const codePattern = typeof payload.codePattern === 'string' ? payload.codePattern.trim() : '';

  if (name.length < 3 || name.length > 100) {
    return { valid: false, error: 'Skill adı 3 ile 100 karakter arasında olmalıdır.' };
  }
  if (!isValidCategory(category)) {
    return { valid: false, error: 'Geçerli bir kategori seçilmelidir.' };
  }
  if (!VALID_IMPACT_LEVELS.has(impact as SkillImpactLevel)) {
    return { valid: false, error: 'Geçerli bir etki seviyesi (Kritik, Yüksek, Standart) seçilmelidir.' };
  }
  if (summary.length < 10 || summary.length > 400) {
    return { valid: false, error: 'Özet açıklama en az 10, en fazla 400 karakter olmalıdır.' };
  }

  const rawRules = Array.isArray(payload.rules)
    ? payload.rules.filter((r): r is string => typeof r === 'string').map((r) => r.trim()).filter(Boolean)
    : [];

  if (rawRules.length === 0) {
    return { valid: false, error: 'En az 1 uygulanabilir kural girilmelidir.' };
  }

  const rawAnti = Array.isArray(payload.antiPatterns)
    ? payload.antiPatterns.filter((r): r is string => typeof r === 'string').map((r) => r.trim()).filter(Boolean)
    : [];

  return {
    valid: true,
    data: {
      name,
      englishName: englishName || name,
      category,
      impact: impact as SkillImpactLevel,
      summary,
      rules: rawRules.slice(0, 8),
      antiPatterns: rawAnti.length > 0 ? rawAnti.slice(0, 6) : ['Kural dışı jenerik şablon veya doğrulanmamış yapı kullanımı.'],
      codePattern: codePattern || '/* Özel kurulan skill kalıbı — SKILL.md düzenleyicisinden genişletilebilir */',
    },
  };
}
