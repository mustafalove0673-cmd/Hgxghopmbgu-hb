import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cog,
  Handshake,
  MessageCircle,
  Phone,
  ShieldCheck,
  ThumbsUp,
} from 'lucide-react';
import type { ProjectItem, SiteBootstrapPayload } from '../../shared/siteTypes';
import { WaterDropletSheen } from './BrandArtwork';
import { ContactQuickBar, buildWhatsAppHref } from './ContactQuickBar';
import { MASTER_BACKDROPS } from './masterArtwork';
import {
  AmbientBackdrop,
  BrassLineDraw,
  EASE_ARCHITECTURAL,
  LiveBeacon,
  Reveal,
  ScrollReveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

interface MasterEngineeringBandsProps {
  data: SiteBootstrapPayload;
  onSelectProject: (project: ProjectItem) => void;
  onOpenQuote: (serviceId?: string, district?: string) => void;
}

const DIAGNOSTIC_MODES = [
  {
    id: 'termal',
    label: 'Termal Kamera',
    heading: 'Kızılötesi Isı Haritalama ile Kırmadan Tespit',
    description:
      'Sıcak su ve tesisat hatlarındaki görünmeyen sızıntılar termal sensörlerle fayans veya duvarlara zarar vermeden santimetrik görüntülenir.',
    specs: ['FLIR Sensör', '0.05 °C Hassasiyet', 'Tek Nokta Onarım'],
    serviceId: 'su-kacagi-tespiti',
  },
  {
    id: 'akustik',
    label: 'Akustik Dinleme',
    heading: 'Dijital Frekansla Temiz Su Kaçağı Bulma',
    description:
      'Zemin altı veya duvar içi soğuk su borularındaki basınçlı kaçaklar dış gürültüyü filtreleyen akustik cihazlarla milimetrik belirlenir.',
    specs: ['Gürültü Filtresi', '6 Bar Test', 'Sıfır Kırım'],
    serviceId: 'su-kacagi-tespiti',
  },
  {
    id: 'kamera',
    label: 'Kanal Kamerası',
    heading: 'Fiber Optik Kamera ile Canlı Gider Analizi',
    description:
      'İnatçı lavabo, klozet ve ana kanal tıkanıklıklarında 30 m HD fiber kamera ile boru içi canlı izlenir ve robotla kırmadan açılır.',
    specs: ['50 m Fiber Kablo', 'HD Eğim Analizi', 'Robotlu Açma'],
    serviceId: 'kanal-acma',
  },
] as const;

const WHY_PILLARS = [
  {
    num: '01',
    icon: ShieldCheck,
    title: 'Temiz İşçilik',
    note: 'Koruyucu örtü ve robotlu ekipmanla fayans veya zemine zarar vermeden tertemiz uygulama.',
  },
  {
    num: '02',
    icon: ThumbsUp,
    title: 'Uygun Fiyat',
    note: 'İşlem öncesi şeffaf keşif fiyatı; sürpriz ek maliyet yok.',
  },
  {
    num: '03',
    icon: Clock,
    title: 'Acil Hızlı Çözüm',
    note: 'Ankara geneli 30 dk ortalama varışla 7/24 mobil servis.',
  },
  {
    num: '04',
    icon: Cog,
    title: 'Cihazlı Tespit',
    note: 'Termal kamera, akustik dinleme ve fiber kanal kamerası.',
  },
  {
    num: '05',
    icon: Handshake,
    title: 'Memnuniyet',
    note: 'Basınç-akış testi ve garantili işlem sonrası destek.',
  },
] as const;

const PROJECT_FILTERS = [
  'Tümü',
  'Kanal Açma',
  'Kombi Tesisatı',
  'Otomatik Sulama',
  'Su Kaçağı',
  'Gider Açma',
  'Su Tesisatı',
] as const;

const prewarmedUrls = new Set<string>();
function prewarmImage(url?: string) {
  if (!url || prewarmedUrls.has(url) || typeof window === 'undefined') return;
  prewarmedUrls.add(url);
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
}

export const MasterEngineeringBands: React.FC<MasterEngineeringBandsProps> = React.memo(({
  data,
  onSelectProject,
  onOpenQuote,
}) => {
  const [diagMode, setDiagMode] = useState<(typeof DIAGNOSTIC_MODES)[number]['id']>('termal');
  const [projectFilter, setProjectFilter] = useState<(typeof PROJECT_FILTERS)[number]>('Tümü');
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);

  const activeDiag =
    DIAGNOSTIC_MODES.find((mode) => mode.id === diagMode) ?? DIAGNOSTIC_MODES[0];

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'Tümü') return data.projects;
    const key = projectFilter.toLocaleLowerCase('tr-TR');
    const matched = data.projects.filter(
      (p) =>
        p.category.toLocaleLowerCase('tr-TR').includes(key) ||
        p.title.toLocaleLowerCase('tr-TR').includes(key)
    );
    return matched.length > 0 ? matched : data.projects;
  }, [data.projects, projectFilter]);

  const safeProjectIndex = activeProjectIndex % Math.max(1, filteredProjects.length);
  const activeProject = filteredProjects[safeProjectIndex] ?? data.projects[0];

  const handleFilterChange = (category: (typeof PROJECT_FILTERS)[number]) => {
    setProjectFilter(category);
    setActiveProjectIndex(0);
  };

  const stepProject = (direction: -1 | 1) => {
    setActiveProjectIndex(
      (prev) => (prev + direction + filteredProjects.length) % filteredProjects.length
    );
  };

  return (
    <>
      {/* ============================================================
          SECTION 4 — DIAGNOSTICS: Slim Tabs + Compact Protocol + 4-Col Horizontal Metric Strip
      ============================================================ */}
      <section
        id="teknoloji"
        aria-label="Kırmadan Termal ve Akustik Tespit Teknolojisi"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.thermalLab}
          alt="Koyu zemin altında termal ısı haritasıyla görünen su ve tesisat hatları"
          className="object-center opacity-85"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.48) 22%, rgba(5,8,13,0.48) 76%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 lg:gap-6 pb-3 lg:pb-5">
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                03 · CİHAZLI KIRMADAN TESPİT
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Termal Kamera, Akustik &amp; Kanal Kamerası
              </h2>
            </div>

            <div className="grid grid-cols-3 lg:flex items-center gap-1.5 lg:gap-4">
              {DIAGNOSTIC_MODES.map((mode) => {
                const isActive = mode.id === diagMode;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setDiagMode(mode.id)}
                    aria-pressed={isActive}
                    className={`relative min-h-[32px] rounded-lg lg:rounded-none px-2 lg:px-0 py-1 text-center lg:text-left text-[10.5px] sm:text-[12px] font-semibold leading-tight transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F4C030]/15 lg:bg-transparent text-[#F4C030] border border-[#F4C030]/45 lg:border-0'
                        : 'bg-white/[0.04] lg:bg-transparent text-[#CBD5E1] hover:text-white border border-white/10 lg:border-0'
                    }`}
                  >
                    {mode.label}
                    {isActive && (
                      <motion.span
                        layoutId="diag-tab-underline"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#38BDF8] to-[#F4C030]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </Reveal>
          <BrassLineDraw className="h-[1px] w-full bg-white/15" />

          <div className="mt-4 lg:mt-7 grid grid-cols-1 lg:grid-cols-12 items-stretch gap-3 lg:gap-6">
            {/* Compact Protocol Card */}
            <ScrollReveal className="lg:col-span-6 liquid-glass liquid-glass-refract rounded-xl lg:rounded-2xl p-3.5 sm:p-5 flex flex-col justify-between">
              <WaterDropletSheen variant="corner" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDiag.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
                >
                  <p className="inline-flex items-center gap-1.5 font-mono text-[9px] lg:text-[10px] tracking-[0.14em] text-[#7DD3FC]">
                    <LiveBeacon colorClass="bg-[#38BDF8]" />
                    <span>AKTİF CİHAZ · {activeDiag.label.toLocaleUpperCase('tr-TR')}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-[14.5px] sm:text-[18px] font-bold leading-snug text-[#F8FAFC]">
                    {activeDiag.heading}
                  </h3>
                  <p className="mt-1.5 text-[11.5px] lg:text-[13px] leading-[1.55] text-[#DCE4EE]">
                    {activeDiag.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/12 pt-2.5 text-[10px] lg:text-[11.5px] text-[#E2E8F0]">
                    {activeDiag.specs.map((spec) => (
                      <span
                        key={spec}
                        className="rounded-md border border-white/12 bg-white/[0.04] px-2 py-0.5"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onOpenQuote(activeDiag.serviceId)}
                      className="gold-btn inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1.5 rounded-full px-3.5 lg:px-4.5 py-1.5 text-[11px] lg:text-[12px] font-bold whitespace-nowrap cursor-pointer"
                    >
                      <span>Tespit Randevusu</span>
                      <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 stroke-[2.3]" aria-hidden="true" />
                    </motion.button>

                    <a
                      href={buildWhatsAppHref(
                        data.company.whatsappNumber,
                        `Merhaba, ${activeDiag.label} ile kırmadan tespit için fotoğraf/konum paylaşmak istiyorum.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="liquid-glass-wa inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold text-[#ECFDF5] whitespace-nowrap"
                    >
                      <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>WhatsApp’tan Yaz</span>
                    </a>

                    <a
                      href={data.company.phoneHref}
                      className="liquid-glass-tile inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white hover:text-[#F4C030] whitespace-nowrap"
                    >
                      <Phone className="h-3 w-3 text-[#F4C030] shrink-0" aria-hidden="true" />
                      <span>Ara</span>
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </ScrollReveal>

            {/* Mobile: Slim 4-Column Horizontal Strip | Desktop: 2×2 Precision Plinth */}
            <ScrollReveal delay={0.04} className="lg:col-span-6 liquid-glass rounded-xl lg:rounded-2xl p-3 sm:p-5 flex items-center">
              <WaterDropletSheen variant="wide" />
              <div className="grid w-full grid-cols-4 lg:grid-cols-2 divide-x lg:divide-x-0 divide-white/12">
                {data.thermalSpecs.map((spec, idx) => {
                  const desktopBorders = [
                    'lg:border-r lg:border-b lg:border-white/14 lg:pr-5 lg:pb-4',
                    'lg:border-b lg:border-white/14 lg:pl-5 lg:pb-4',
                    'lg:border-r lg:border-white/14 lg:pr-5 lg:pt-4',
                    'lg:pl-5 lg:pt-4',
                  ][idx];

                  return (
                    <div
                      key={spec.id}
                      className={`px-1.5 sm:px-2 text-center lg:text-left ${desktopBorders}`}
                    >
                      <div className="font-display text-[15px] sm:text-[22px] lg:text-[30px] font-extrabold leading-none tracking-[-0.025em] text-[#F4C030] tabular-nums">
                        {spec.metric}
                      </div>
                      <h3 className="mt-1 lg:mt-2 font-display text-[9.5px] sm:text-[12px] lg:text-[14px] font-semibold text-[#F8FAFC] leading-tight">
                        {spec.label}
                      </h3>
                      <p className="hidden lg:block mt-0.5 text-[11.5px] leading-[1.45] text-[#CBD5E1]">
                        {spec.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 5 — WHY US: Asymmetric Bento Mosaic (Zero Stacked Squares!)
      ============================================================ */}
      <section
        id="neden-biz"
        aria-label="Neden Güneş Sıhhi Tesisat"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.whySanctuary}
          alt="Altın gün batımında villa bahçesinde çalışan otomatik çim sulama fıskiyeleri"
          className="object-center opacity-82"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.42) 22%, rgba(5,8,13,0.72) 78%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="max-w-[560px]">
            <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
              04 · NEDEN GÜNEŞ SIHHİ TESİSAT?
            </p>
            <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
              Temiz İşçilik, Uygun Fiyat &amp; Hızlı Çözüm
            </h2>
          </Reveal>

          {/* Mobile: Asymmetric Bento (1 wide horizontal strip + 2×2 compact cards); Desktop: 5-col bar */}
          <StaggerGroup className="mt-4 lg:mt-8 grid grid-cols-2 lg:grid-cols-5 gap-2 lg:gap-3">
            {WHY_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isLeadBanner = idx === 0;
              return (
                <StaggerItem
                  key={pillar.num}
                  className={isLeadBanner ? 'col-span-2 lg:col-span-1' : 'col-span-1'}
                >
                  <div
                    className={`liquid-glass h-full rounded-xl p-3 lg:p-4 flex ${
                      isLeadBanner
                        ? 'flex-row lg:flex-col items-center lg:items-start gap-3 lg:gap-0 justify-between'
                        : 'flex-col justify-between'
                    }`}
                  >
                    <WaterDropletSheen variant="corner" className="opacity-55" />
                    <div
                      className={`flex items-center justify-between ${
                        isLeadBanner ? 'shrink-0 lg:w-full gap-2' : 'w-full'
                      }`}
                    >
                      <span className="font-mono text-[9.5px] text-[#7DD3FC] tabular-nums">
                        {pillar.num}
                      </span>
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#F4C030]/35 bg-[#F4C030]/10">
                        <Icon className="h-3.5 w-3.5 text-[#F4C030] stroke-[1.9]" aria-hidden="true" />
                      </div>
                    </div>
                    <div className={isLeadBanner ? 'min-w-0 lg:mt-4' : 'mt-2.5 lg:mt-4'}>
                      <h3 className="font-display text-[12.5px] lg:text-[14px] font-semibold leading-tight text-[#F8FAFC]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-[10.5px] lg:text-[11.5px] leading-[1.45] text-[#CBD5E1]">
                        {pillar.note}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      <ContactQuickBar
        company={data.company}
        badge="DİREKT USTA DESTEĞİ"
        headline="Arızanın fotoğrafını WhatsApp’tan gönderin, anında çözüm önerelim."
        whatsappText="Merhaba, tesisat arızamız için doğrudan ustayla görüşmek istiyorum."
        serviceId="su-kacagi-tespiti"
        onOpenQuote={onOpenQuote}
      />

      {/* ============================================================
          SECTION 6 — PROCESS: Compact 2×2 Mobile Bento / 4-Col Desktop Timeline
      ============================================================ */}
      <section
        id="surec"
        aria-label="4 Adımda Hızlı Servis Süreci"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.processBlueprint}
          alt="Altın teknik tesisat planları ve ölçüm ekipmanları içeren çalışma masası"
          className="object-center opacity-80"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.48) 24%, rgba(5,8,13,0.7) 78%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-1.5 lg:gap-6">
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                05 · ÇALIŞMA DİSİPLİNİMİZ
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                4 Adımda Kırmadan &amp; Garantili Teslim
              </h2>
            </div>
            <p className="max-w-[330px] text-[11px] lg:text-[13px] leading-[1.5] text-[#D8E1EC] lg:text-right">
              İlk çağrınızdan akış ve basınç testine kadar planlı, temiz saha süreci.
            </p>
          </Reveal>

          <div className="relative mt-4 lg:mt-8">
            <BrassLineDraw className="hidden lg:block pointer-events-none absolute top-[18px] right-0 left-0 h-[1px] bg-gradient-to-r from-[#38BDF8]/30 via-[#F4C030]/75 to-[#38BDF8]/30" />

            {/* 2×2 Compact Grid on Mobile, 4-Col on Desktop */}
            <StaggerGroup className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3.5 lg:gap-5">
              {data.processSteps.map((step) => (
                <StaggerItem key={step.step}>
                  <motion.div
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.18, ease: EASE_ARCHITECTURAL }}
                    className="liquid-glass relative flex h-full flex-col rounded-xl p-3 lg:p-4.5"
                  >
                    <WaterDropletSheen variant="corner" className="opacity-55" />
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="font-display text-[18px] lg:text-[28px] font-extrabold leading-none tracking-[-0.03em] text-[#F4C030] tabular-nums">
                        {step.step}
                      </span>
                      <span className="font-mono text-[9px] lg:text-[10px] tracking-[0.08em] text-[#7DD3FC] tabular-nums">
                        {step.duration}
                      </span>
                    </div>

                    <h3 className="mt-2 lg:mt-3 font-display text-[12px] lg:text-[15px] font-bold leading-snug text-[#F8FAFC]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[10.5px] lg:text-[12px] leading-[1.45] lg:leading-[1.58] text-[#CBD5E1]">
                      {step.description}
                    </p>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 7 — PROJECTS: Wide Horizontal Banner + 2-Column Pinterest Masonry on Mobile!
      ============================================================ */}
      <section
        id="projelerimiz"
        aria-label="Projelerimiz"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        {activeProject && (
          <img
            src={activeProject.mobileImageUrl || activeProject.imageUrl}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="async"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-25"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.62) 20%, rgba(5,8,13,0.78) 80%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 lg:gap-6 pb-3 lg:pb-5">
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                06 · GERÇEK SAHA UYGULAMALARI
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Tamamlanan Kanal, Kaçak &amp; Sulama İşlerimiz
              </h2>
            </div>

            {/* Compact Static Wrapping Category Chips */}
            <div className="flex flex-wrap items-center gap-1.5 lg:gap-x-4">
              {PROJECT_FILTERS.map((category) => {
                const isActive = projectFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => handleFilterChange(category)}
                    aria-pressed={isActive}
                    className={`relative min-h-[28px] lg:min-h-[34px] rounded-full lg:rounded-none px-2.5 lg:px-0 py-0.5 lg:pb-1 text-[10.5px] lg:text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F4C030]/18 lg:bg-transparent text-[#F4C030] border border-[#F4C030]/50 lg:border-0'
                        : 'bg-white/[0.04] lg:bg-transparent text-[#CBD5E1] hover:text-white border border-white/10 lg:border-0'
                    }`}
                  >
                    {category}
                    {isActive && (
                      <motion.span
                        layoutId="proj-filter-line"
                        aria-hidden="true"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="hidden lg:block absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-[#38BDF8] to-[#F4C030]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </Reveal>
          <BrassLineDraw className="h-[1px] w-full bg-white/15" />

          {activeProject && (
            <div className="mt-4 lg:mt-7 grid grid-cols-1 lg:grid-cols-12 items-stretch gap-3 lg:gap-6">
              {/* Featured Project — Wide Horizontal 16:8 Banner on Mobile, Editorial Frame on Desktop */}
              <ScrollReveal className="lg:col-span-7 liquid-glass liquid-glass-refract flex flex-col rounded-xl lg:rounded-2xl">
                <WaterDropletSheen variant="corner" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.22, ease: EASE_ARCHITECTURAL }}
                    className="flex flex-1 flex-col"
                  >
                    <div className="relative aspect-[16/8.5] sm:aspect-[16/9.5] lg:aspect-[16/10] w-full overflow-hidden bg-[#080E18]">
                      <img
                        src={activeProject.imageUrl}
                        srcSet={
                          activeProject.mobileImageUrl
                            ? `${activeProject.mobileImageUrl} 640w, ${activeProject.imageUrl} 1080w`
                            : undefined
                        }
                        sizes="(max-width: 768px) 380px, 768px"
                        alt={activeProject.title}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060C16] via-[#060C16]/72 via-42% to-black/10"
                      />
                      <div className="absolute right-3 bottom-2.5 left-3 lg:right-5 lg:bottom-4 lg:left-5">
                        <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.12em] text-[#F4C030] tabular-nums">
                          {activeProject.category} · {activeProject.location} · {activeProject.year}
                        </p>
                        <h3 className="mt-0.5 font-display text-[13.5px] sm:text-[17px] lg:text-[20px] font-bold leading-snug text-[#F8FAFC]">
                          {activeProject.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-3 sm:p-4 lg:p-5">
                      <p className="text-[11px] lg:text-[13px] leading-[1.52] lg:leading-[1.64] text-[#DCE4EE]">
                        {activeProject.summary}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-2.5 lg:pt-3.5">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={buildWhatsAppHref(
                              data.company.whatsappNumber,
                              `Merhaba, "${activeProject.title}" benzeri bir işlem için fiyat bilgisi alabilir miyim?`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="liquid-glass-wa inline-flex min-h-[32px] lg:min-h-[36px] items-center gap-1 rounded-full px-3 py-1 text-[10.5px] lg:text-[11.5px] font-bold text-[#ECFDF5] whitespace-nowrap"
                          >
                            <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span>WhatsApp</span>
                          </a>

                          <a
                            href={data.company.phoneHref}
                            className="liquid-glass-tile inline-flex min-h-[32px] lg:min-h-[36px] items-center gap-1 rounded-full px-3 py-1 text-[10.5px] lg:text-[11.5px] font-semibold text-white hover:text-[#F4C030] whitespace-nowrap"
                          >
                            <Phone className="h-3 w-3 text-[#F4C030] shrink-0" aria-hidden="true" />
                            <span>Ara</span>
                          </a>
                        </div>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onSelectProject(activeProject)}
                          className="gold-btn inline-flex min-h-[32px] lg:min-h-[36px] items-center justify-center gap-1 rounded-full px-3.5 lg:px-4 py-1 text-[10.5px] lg:text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Proje Detayı</span>
                          <ArrowUpRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 stroke-[2.3]" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </ScrollReveal>

              {/* Mobile: 2-Column Pinterest Masonry Wall! | Desktop: Sleek 5-Row Vertical Index */}
              <ScrollReveal delay={0.04} className="lg:col-span-5 flex flex-col justify-between">
                {/* Mobile Pinterest Masonry */}
                <div className="columns-2 gap-2 space-y-2 lg:hidden">
                  {filteredProjects.map((project, idx) => {
                    const isSelected = idx === safeProjectIndex;
                    const aspectClass = idx % 2 === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]';
                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => setActiveProjectIndex(idx)}
                        aria-pressed={isSelected}
                        className={`break-inside-avoid block w-full overflow-hidden rounded-xl text-left cursor-pointer transition-all ${
                          isSelected ? 'liquid-glass-tile-active' : 'liquid-glass-tile'
                        }`}
                      >
                        <div className={`relative w-full overflow-hidden bg-[#09111E] ${aspectClass}`}>
                          <img
                            src={project.thumbnailUrl || project.mobileImageUrl || project.imageUrl}
                            alt={project.title}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080D]/90 via-transparent to-transparent"
                          />
                          <span className="absolute bottom-1.5 left-2 font-mono text-[8.5px] font-semibold text-[#F4C030]">
                            {project.category}
                          </span>
                        </div>
                        <div className="p-2">
                          <h4 className="font-display text-[11px] font-semibold leading-snug text-[#F8FAFC] line-clamp-2">
                            {project.title}
                          </h4>
                          <p className="mt-0.5 font-mono text-[8.5px] text-[#7DD3FC] truncate">
                            {project.location}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Desktop Crisp Horizontal Rows */}
                <div className="hidden lg:grid grid-cols-1 gap-2">
                  {filteredProjects.map((project, idx) => {
                    const isSelected = idx === safeProjectIndex;
                    return (
                      <motion.button
                        key={project.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onMouseEnter={() => prewarmImage(project.mobileImageUrl || project.imageUrl)}
                        onFocus={() => prewarmImage(project.mobileImageUrl || project.imageUrl)}
                        onClick={() => setActiveProjectIndex(idx)}
                        aria-pressed={isSelected}
                        className={`group flex w-full items-center gap-3 rounded-xl p-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C030] ${
                          isSelected ? 'liquid-glass-tile-active' : 'liquid-glass-tile'
                        }`}
                      >
                        <div className="h-13 w-20 shrink-0 overflow-hidden rounded-lg bg-[#09111E]">
                          <img
                            src={project.thumbnailUrl || project.imageUrl}
                            alt={project.title}
                            width={80}
                            height={52}
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[9.5px] tracking-[0.1em] text-[#7DD3FC] tabular-nums">
                            0{idx + 1} · {project.location}
                          </p>
                          <h4 className="mt-0.5 truncate font-display text-[13px] font-semibold text-[#F8FAFC]">
                            {project.title}
                          </h4>
                          <p className="mt-0.5 text-[10.5px] text-[#B8C4D4] truncate">
                            {project.category}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/12 pt-2.5">
                  <span className="font-mono text-[10.5px] text-[#CBD5E1] tabular-nums">
                    {String(safeProjectIndex + 1).padStart(2, '0')} /{' '}
                    {String(filteredProjects.length).padStart(2, '0')}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => stepProject(-1)}
                      aria-label="Önceki proje"
                      className="liquid-glass-tile flex h-8 w-8 items-center justify-center rounded-full text-[#F4C030] cursor-pointer"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.92 }}
                      onClick={() => stepProject(1)}
                      aria-label="Sonraki proje"
                      className="liquid-glass-tile flex h-8 w-8 items-center justify-center rounded-full text-[#F4C030] cursor-pointer"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  </div>
                </div>
              </ScrollReveal>
            </div>
          )}
        </div>
      </section>
    </>
  );
});
MasterEngineeringBands.displayName = 'MasterEngineeringBands';
