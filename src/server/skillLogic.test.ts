import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  DEFAULT_200_SKILLS,
  DEFAULT_BUTTON_PATTERNS,
  SKILL_CATEGORIES,
} from './catalog/index.ts';
import {
  compileActiveSkillsBundle,
  computeSystemSummary,
  filterSkills,
  isValidSlug,
  renderSkillMarkdown,
  resolveSafeSkillPath,
  slugifyTurkish,
  syncFrontmatterActiveFlag,
  validateCreateSkillPayload,
} from './skillLogic.ts';

test('catalog contains exactly 200 unique skills distributed 20 per 10 categories', () => {
  assert.equal(SKILL_CATEGORIES.length, 10);
  assert.equal(DEFAULT_200_SKILLS.length, 200);

  const slugSet = new Set<string>();
  const codeSet = new Set<string>();

  for (const cat of SKILL_CATEGORIES) {
    const inCategory = DEFAULT_200_SKILLS.filter((s) => s.category === cat.id);
    assert.equal(inCategory.length, 20, `Category ${cat.id} should have exactly 20 skills`);
  }

  for (const skill of DEFAULT_200_SKILLS) {
    assert.equal(isValidSlug(skill.slug), true, `Invalid slug: ${skill.slug}`);
    assert.equal(slugSet.has(skill.slug), false, `Duplicate slug: ${skill.slug}`);
    assert.equal(codeSet.has(skill.code), false, `Duplicate code: ${skill.code}`);
    assert.equal(skill.active, true, `Skill ${skill.slug} should start active`);
    assert.ok(skill.rules.length >= 2);
    assert.ok(skill.antiPatterns.length >= 1);
    slugSet.add(skill.slug);
    codeSet.add(skill.code);
  }

  assert.equal(DEFAULT_BUTTON_PATTERNS.length, 24);
});

test('Turkish slugification normalizes diacritics cleanly', () => {
  assert.equal(slugifyTurkish('Özel İsviçre Işık Dengesi'), 'ozel-isvicre-isik-dengesi');
  assert.equal(slugifyTurkish('Çağdaş Şablon Yasağı!'), 'cagdas-sablon-yasagi');
});

test('resolveSafeSkillPath prevents path traversal attacks', () => {
  const root = path.resolve('/tmp/test_skills_root');
  const okPath = resolveSafeSkillPath(root, 'anti-ai-slop', 'ban-purple-mesh-gradients');
  assert.ok(okPath.startsWith(root + path.sep));
  assert.ok(okPath.endsWith(path.join('anti-ai-slop', 'ban-purple-mesh-gradients', 'SKILL.md')));

  assert.throws(() => resolveSafeSkillPath(root, 'anti-ai-slop', '../../etc/passwd'));
  assert.throws(() => resolveSafeSkillPath(root, 'anti-ai-slop', '../outside'));
  assert.throws(() => resolveSafeSkillPath(root, 'invalid-cat' as never, 'valid-slug'));
});

test('frontmatter active flag sync updates SKILL.md cleanly', () => {
  const sample = DEFAULT_200_SKILLS[0];
  const md = renderSkillMarkdown(sample);
  assert.match(md, /active: true/);

  const deactivated = syncFrontmatterActiveFlag(md, false, '2026-11-27T01:00:00.000Z');
  assert.match(deactivated, /active: false/);
  assert.match(deactivated, /updatedAt: "2026-11-27T01:00:00\.000Z"/);

  const reactivated = syncFrontmatterActiveFlag(deactivated, true, '2026-11-27T01:05:00.000Z');
  assert.match(reactivated, /active: true/);
});

test('filterSkills supports Turkish case-insensitive search and category/status filters', () => {
  const byCategory = filterSkills(DEFAULT_200_SKILLS, { category: 'awwwards-craft' });
  assert.equal(byCategory.length, 20);

  const turkishSearch = filterSkills(DEFAULT_200_SKILLS, { search: 'İsviçre' });
  assert.ok(turkishSearch.length >= 2);

  const modified = DEFAULT_200_SKILLS.map((s, i) => (i === 0 ? { ...s, active: false } : s));
  assert.equal(filterSkills(modified, { status: 'active' }).length, 199);
  assert.equal(filterSkills(modified, { status: 'inactive' }).length, 1);
});

test('summary computation and active bundle compiler match active counts', () => {
  const modified = DEFAULT_200_SKILLS.map((s, i) => (i < 5 ? { ...s, active: false } : s));
  const diskSet = new Set(modified.map((s) => s.slug));
  const summary = computeSystemSummary(modified, DEFAULT_BUTTON_PATTERNS, diskSet);

  assert.equal(summary.totalSkills, 200);
  assert.equal(summary.activeSkills, 195);
  assert.equal(summary.diskSyncedFiles, 200);
  assert.equal(summary.totalButtons, 24);

  const bundle = compileActiveSkillsBundle(modified, new Map(), DEFAULT_BUTTON_PATTERNS);
  assert.match(bundle, /Toplam Aktif Skill: 195 \/ 200/);
  assert.equal(bundle.includes(modified[0].code), false);
  assert.equal(bundle.includes(modified[10].code), true);
});

test('validateCreateSkillPayload enforces required fields without silent fallback', () => {
  const emptyResult = validateCreateSkillPayload({ name: '', category: 'design-architecture', summary: '', rules: [] });
  assert.equal(emptyResult.valid, false);

  const goodResult = validateCreateSkillPayload({
    name: 'Özel Grid Ritmi',
    category: 'design-architecture',
    impact: 'Yüksek',
    summary: 'Masaüstü ve mobil düzenlerde 8px temel ritim kuralı.',
    rules: ['Tüm dış boşluklar 8px katlarıdır.'],
  });
  assert.equal(goodResult.valid, true);
});
