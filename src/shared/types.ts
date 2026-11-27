export type SkillCategoryId =
  | 'design-architecture'
  | 'anti-ai-slop'
  | 'awwwards-craft'
  | 'button-systems'
  | 'typography-swiss-grid'
  | 'motion-choreography'
  | 'webgl-spatial'
  | 'color-dark-optics'
  | 'accessibility-ux'
  | 'performance-fullstack';

export type SkillImpactLevel = 'Kritik' | 'Yüksek' | 'Standart';

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  order: number;
  name: string;
  englishName: string;
  description: string;
  targetCount: number;
}

export interface SkillDefinition {
  id: string;
  slug: string;
  code: string;
  name: string;
  englishName: string;
  category: SkillCategoryId;
  impact: SkillImpactLevel;
  summary: string;
  lineage: string;
  rules: string[];
  antiPatterns: string[];
  codePattern: string;
  checklist: string[];
  active: boolean;
  isCustom?: boolean;
  filePath: string;
  updatedAt: string;
}

export interface SkillDetail extends SkillDefinition {
  markdown: string;
  diskExists: boolean;
}

export interface SkillPreset {
  id: string;
  name: string;
  description: string;
  categories: SkillCategoryId[] | 'all';
}

export type ButtonVariantKind =
  | 'magnetic'
  | 'tactile-primary'
  | 'kinetic-roll'
  | 'curtain-sweep'
  | 'hairline-editorial'
  | 'hold-confirm'
  | 'async-morph'
  | 'command-kbd'
  | 'split-action'
  | 'segmented-toggle'
  | 'destructive-guard'
  | 'architectural-frame'
  | 'copy-feedback'
  | 'icon-affordance'
  | 'stepper-precision'
  | 'arrow-reveal'
  | 'outline-ink'
  | 'quiet-ghost'
  | 'toggle-switch'
  | 'drawer-trigger'
  | 'filter-chip-btn'
  | 'download-progress'
  | 'floating-dock-btn'
  | 'focus-ring-wcag';

export interface ButtonPatternSpec {
  id: string;
  code: string;
  name: string;
  category: string;
  variant: ButtonVariantKind;
  principle: string;
  timingSpec: string;
  accessibilityRule: string;
  codeSnippet: string;
  active: boolean;
  invocations: number;
  lastTestedAt: string | null;
}

export interface CategoryBreakdown {
  id: SkillCategoryId;
  order: number;
  name: string;
  englishName: string;
  description: string;
  total: number;
  active: number;
  diskSynced: number;
}

export interface SystemSummary {
  totalSkills: number;
  activeSkills: number;
  diskSyncedFiles: number;
  customSkills: number;
  totalButtons: number;
  activeButtons: number;
  totalButtonTests: number;
  categories: CategoryBreakdown[];
  presets: SkillPreset[];
  generatedAt: string;
}
