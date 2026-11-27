import type {
  SkillCategoryId,
  SkillCategoryMeta,
  SkillDefinition,
  SkillImpactLevel,
  SkillPreset,
} from '../../shared/types.ts';

export const SKILL_CATEGORIES: SkillCategoryMeta[] = [
  {
    id: 'design-architecture',
    order: 1,
    name: 'Tasarım Mimarisi',
    englishName: 'Design Architecture & Visual Systems',
    description:
      'Görsel hiyerarşi, 60-30-10 renk bütçesi, uzamsal matematik, iç içe yarıçap hesabı ve domain-native estetik tasarım skilleri.',
    targetCount: 20,
  },
  {
    id: 'anti-ai-slop',
    order: 2,
    name: 'Anti-AI-Slop Disiplini',
    englishName: 'Anti-AI-Slop & Editorial Restraint',
    description:
      'Mor gradyan, 3’lü kart şablonu, sahte skor panosu, pill kalabalığı ve jenerik Inter/Roboto klişelerini kökten yasaklayan 20 disiplin skili.',
    targetCount: 20,
  },
  {
    id: 'awwwards-craft',
    order: 3,
    name: 'Awwwards SOTD Mühendisliği',
    englishName: 'Awwwards SOTD Web Craft',
    description:
      'Lenis akıcı kaydırma, GSAP ScrollTrigger koreografisi, SplitText kinetik başlıklar, FLIP geçişleri ve editoryal hikaye anlatımı skilleri.',
    targetCount: 20,
  },
  {
    id: 'button-systems',
    order: 4,
    name: 'Buton & Kontrol Mühendisliği',
    englishName: 'Button & Micro-Interaction Craft',
    description:
      'Emil Kowalski ve Linear çizgisinde 0.97 dokunsal baskı, manyetik çekim, basılı tutma onayı, asenkron morfoloji ve erişilebilir buton skilleri.',
    targetCount: 20,
  },
  {
    id: 'typography-swiss-grid',
    order: 5,
    name: 'Tipografi & İsviçre Izgarası',
    englishName: 'Typography & Swiss Grid Architecture',
    description:
      '2+1 font kuralı, akışkan clamp() ölçeği, tabular-nums hizalaması, optik harf aralığı ve Josef Müller-Brockmann ızgara disiplini.',
    targetCount: 20,
  },
  {
    id: 'motion-choreography',
    order: 6,
    name: 'Hareket & Fizik Koreografisi',
    englishName: 'Motion Physics & Choreography',
    description:
      '200ms geri bildirim bütçesi, kesintiye duyarlı yay fiziği, origin-aware açılış, compositor-only GPU katmanları ve azaltılmış hareket desteği.',
    targetCount: 20,
  },
  {
    id: 'webgl-spatial',
    order: 7,
    name: 'WebGL, Shader & 3D Sahne',
    englishName: 'WebGL, GLSL Shaders & Spatial UX',
    description:
      'Özel GLSL fragment shader’lar, kağıt dokusu gürültüsü, canvas kare sekanslama, Three.js kaynak temizliği ve yazılım WebGL bütçeleri.',
    targetCount: 20,
  },
  {
    id: 'color-dark-optics',
    order: 8,
    name: 'Renk, Optik & Karanlık Mod',
    englishName: 'Color Science & Dark Mode Optics',
    description:
      'Karanlık modda ışık taşması (irradiation) telafisi, OKLCH algısal denge, 4.5:1 kontrast katmanları ve nötr sıcaklık tutarlılığı.',
    targetCount: 20,
  },
  {
    id: 'accessibility-ux',
    order: 9,
    name: 'Erişilebilirlik & UX Psikolojisi',
    englishName: 'Accessibility (WCAG) & Human Factors',
    description:
      'Semantik HTML, klavye odak halkaları, 44px dokunma hedefleri, Fitts/Hick yasaları, durum tamlığı ve bilişsel yük yönetimi.',
    targetCount: 20,
  },
  {
    id: 'performance-fullstack',
    order: 10,
    name: 'Performans & Gerçek Backend',
    englishName: 'Core Web Vitals & Real Backend Architecture',
    description:
      'INP/LCP/CLS optimizasyonu, sıfır kırık görsel politikası, gerçek REST API kalıcılığı, atomik dosya yazımı ve güvenli sunucu mimarisi.',
    targetCount: 20,
  },
];

export const SKILL_PRESETS: SkillPreset[] = [
  {
    id: 'full-200',
    name: 'Tam Paket (200/200 Aktif)',
    description: 'Tüm 10 alandaki 200 skill aynı anda aktif edilir; maksimum üretim ve tasarım kalitesi.',
    categories: 'all',
  },
  {
    id: 'core-60',
    name: 'Çekirdek 60 (Tasarım + Anti-Slop + Awwwards)',
    description: 'İlk 3 çekirdek kategori (20 Tasarım + 20 Anti-Slop + 20 Awwwards) aktif edilir.',
    categories: ['design-architecture', 'anti-ai-slop', 'awwwards-craft'],
  },
  {
    id: 'awwwards-motion',
    name: 'Awwwards + Buton + Hareket (60)',
    description: 'SOTD seviyesinde kinetik tipografi, buton mikro-etkileşimi ve fizik koreografisi.',
    categories: ['awwwards-craft', 'button-systems', 'motion-choreography'],
  },
  {
    id: 'editorial-swiss',
    name: 'İsviçre Editoryal & Tipografi (60)',
    description: 'Anti-Slop, İsviçre ızgara tipografisi ve renk/optik hassasiyet birleşimi.',
    categories: ['anti-ai-slop', 'typography-swiss-grid', 'color-dark-optics'],
  },
  {
    id: 'production-grade',
    name: 'Gerçek Backend & Erişilebilirlik (60)',
    description: 'Tasarım mimarisi, WCAG erişilebilirlik ve gerçek sunucu/performans mühendisliği.',
    categories: ['design-architecture', 'accessibility-ux', 'performance-fullstack'],
  },
  {
    id: 'spatial-webgl',
    name: 'WebGL & İleri Sahne Paketi (60)',
    description: 'Awwwards craft, WebGL shader mühendisliği ve GPU hareket koreografisi.',
    categories: ['awwwards-craft', 'webgl-spatial', 'motion-choreography'],
  },
];

export interface RawSkillSeed {
  slug: string;
  code: string;
  name: string;
  englishName: string;
  impact: SkillImpactLevel;
  summary: string;
  lineage: string;
  rules: string[];
  antiPatterns: string[];
  codePattern: string;
  checklist: string[];
}

export function hydrateCategorySkills(
  category: SkillCategoryId,
  seeds: RawSkillSeed[],
): SkillDefinition[] {
  const timestamp = '2026-11-27T00:00:00.000Z';
  return seeds.map((seed) => ({
    id: `${category}__${seed.slug}`,
    slug: seed.slug,
    code: seed.code,
    name: seed.name,
    englishName: seed.englishName,
    category,
    impact: seed.impact,
    summary: seed.summary,
    lineage: seed.lineage,
    rules: [...seed.rules],
    antiPatterns: [...seed.antiPatterns],
    codePattern: seed.codePattern,
    checklist: [...seed.checklist],
    active: true,
    isCustom: false,
    filePath: `installed_skills/${category}/${seed.slug}/SKILL.md`,
    updatedAt: timestamp,
  }));
}
