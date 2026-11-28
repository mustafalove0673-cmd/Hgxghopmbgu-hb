export interface ResponsiveBackdrop {
  lg: string;
  sm: string;
  srcSet: string;
}

function makeBackdrop(name: string): ResponsiveBackdrop {
  const sm = `/src/assets/images/opt/${name}-sm.webp`;
  const lg = `/src/assets/images/opt/${name}-lg.webp`;
  return {
    lg,
    sm,
    srcSet: `${sm} 768w, ${lg} 1376w`,
  };
}

export const MASTER_BACKDROPS = {
  heroVilla: makeBackdrop('sun_water_hero'),
  servicesCopper: makeBackdrop('water_droplets_glass'),
  aboutCraft: makeBackdrop('about_craft'),
  thermalLab: makeBackdrop('thermal_lab'),
  whySanctuary: makeBackdrop('irrigation_golden_garden'),
  processBlueprint: makeBackdrop('process_blueprint'),
  boilerArchitecture: makeBackdrop('services_copper'),
  cityNightGold: makeBackdrop('city_night_gold'),
  stoneWaterCaustics: makeBackdrop('stone_water_caustics'),
  obsidianGoldRibbons: makeBackdrop('obsidian_gold_ribbons'),
} as const;

export const PROJECT_WARM_IMAGES = {
  sm: [
    '/src/assets/images/opt/svc_kanal_goruntuleme-sm.webp',
    '/src/assets/images/opt/svc_kombi_tesisat-sm.webp',
    '/src/assets/images/opt/svc_otomatik_sulama-sm.webp',
    '/src/assets/images/opt/svc_kacak_tespit-sm.webp',
    '/src/assets/images/opt/proj_kanal_acma-sm.webp',
    '/src/assets/images/opt/proj_gider_acma-sm.webp',
    '/src/assets/images/opt/proj_kacak_tespit-sm.webp',
    '/src/assets/images/opt/proj_otomatik_sulama-sm.webp',
    '/src/assets/images/opt/proj_su_tesisati_hat-sm.webp',
  ],
  lg: [
    '/src/assets/images/opt/svc_kanal_goruntuleme-lg.webp',
    '/src/assets/images/opt/svc_kombi_tesisat-lg.webp',
    '/src/assets/images/opt/svc_otomatik_sulama-lg.webp',
    '/src/assets/images/opt/svc_kacak_tespit-lg.webp',
    '/src/assets/images/opt/proj_kanal_acma-lg.webp',
    '/src/assets/images/opt/proj_gider_acma-lg.webp',
    '/src/assets/images/opt/proj_kacak_tespit-lg.webp',
    '/src/assets/images/opt/proj_otomatik_sulama-lg.webp',
    '/src/assets/images/opt/proj_su_tesisati_hat-lg.webp',
  ],
} as const;
