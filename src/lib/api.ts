import type {
  ButtonPatternSpec,
  SkillCategoryId,
  SkillDefinition,
  SkillDetail,
  SkillImpactLevel,
  SystemSummary,
} from '../shared/types';

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Sunucu hatası (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchSkillsAndSummary(): Promise<{
  skills: SkillDefinition[];
  summary: SystemSummary;
}> {
  const res = await fetch('/api/skills');
  return parseJson(res);
}

export async function fetchSkillDetail(slug: string): Promise<SkillDetail> {
  const res = await fetch(`/api/skills/${encodeURIComponent(slug)}`);
  return parseJson(res);
}

export async function toggleSkillActive(
  slug: string,
  active?: boolean,
): Promise<{ skill: SkillDefinition; summary: SystemSummary }> {
  const res = await fetch(`/api/skills/${encodeURIComponent(slug)}/toggle`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(typeof active === 'boolean' ? { active } : {}),
  });
  return parseJson(res);
}

export async function saveSkillMarkdown(
  slug: string,
  markdown: string,
): Promise<SkillDetail> {
  const res = await fetch(`/api/skills/${encodeURIComponent(slug)}/content`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ markdown }),
  });
  return parseJson(res);
}

export async function createCustomSkill(input: {
  name: string;
  englishName: string;
  category: SkillCategoryId;
  impact: SkillImpactLevel;
  summary: string;
  rules: string[];
  antiPatterns: string[];
  codePattern: string;
}): Promise<{ skill: SkillDetail; summary: SystemSummary }> {
  const res = await fetch('/api/skills', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson(res);
}

export async function deleteCustomSkill(
  slug: string,
): Promise<{ deleted: true; summary: SystemSummary }> {
  const res = await fetch(`/api/skills/${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  });
  return parseJson(res);
}

export async function bulkToggleSkills(
  category: SkillCategoryId | 'all',
  active: boolean,
): Promise<{ affected: number; skills: SkillDefinition[]; summary: SystemSummary }> {
  const res = await fetch('/api/skills/bulk-toggle', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category, active }),
  });
  return parseJson(res);
}

export async function applySkillPreset(
  presetId: string,
): Promise<{ presetName: string; skills: SkillDefinition[]; summary: SystemSummary }> {
  const res = await fetch(`/api/presets/${encodeURIComponent(presetId)}/apply`, {
    method: 'POST',
  });
  return parseJson(res);
}

export async function fetchButtons(): Promise<{
  buttons: ButtonPatternSpec[];
  summary: SystemSummary;
}> {
  const res = await fetch('/api/buttons');
  return parseJson(res);
}

export async function recordButtonTest(
  id: string,
): Promise<{ button: ButtonPatternSpec; summary: SystemSummary }> {
  const res = await fetch(`/api/buttons/${encodeURIComponent(id)}/test`, {
    method: 'POST',
  });
  return parseJson(res);
}

export async function toggleButtonActive(
  id: string,
): Promise<{ button: ButtonPatternSpec; summary: SystemSummary }> {
  const res = await fetch(`/api/buttons/${encodeURIComponent(id)}/toggle`, {
    method: 'PATCH',
  });
  return parseJson(res);
}

export async function fetchActiveBundle(): Promise<{
  markdown: string;
  activeSkillsCount: number;
  totalSkillsCount: number;
  activeButtonsCount: number;
  byteLength: number;
}> {
  const res = await fetch('/api/export/bundle');
  return parseJson(res);
}

export async function copyTextSafely(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
