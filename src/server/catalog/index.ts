import { SKILL_CATEGORIES, SKILL_PRESETS } from './categories.ts';
import { CORE_60_SKILLS } from './coreSkills.ts';
import { EXTENDED_SKILLS_A } from './extendedSkillsA.ts';
import { EXTENDED_SKILLS_B } from './extendedSkillsB.ts';
import { DEFAULT_BUTTON_PATTERNS } from './buttonPatterns.ts';
import type { SkillDefinition } from '../../shared/types.ts';

export { SKILL_CATEGORIES, SKILL_PRESETS, DEFAULT_BUTTON_PATTERNS };

export const DEFAULT_200_SKILLS: SkillDefinition[] = [
  ...CORE_60_SKILLS,
  ...EXTENDED_SKILLS_A,
  ...EXTENDED_SKILLS_B,
];
