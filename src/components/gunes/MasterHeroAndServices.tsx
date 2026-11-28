import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Droplets, Menu, MessageCircle, Phone, X } from 'lucide-react';
import type { ServiceItem, SiteBootstrapPayload } from '../../shared/siteTypes';
import { GunesLogo, ServiceIcon, WaterDropletSheen } from './BrandArtwork';
import { buildWhatsAppHref } from './ContactQuickBar';
import { MASTER_BACKDROPS } from './masterArtwork';
import {
  AmbientBackdrop,
  BrassLineDraw,
  CircularScrollOrb,
  CountUpMetric,
  EASE_ARCHITECTURAL,
  GlassShimmerSweep,
  LiveBeacon,
  Reveal,
  ScrollReveal,
  SolarWaterParticles,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

interface MasterHeroAndServicesProps {
  data: SiteBootstrapPayload;
  onSelectService: (service: ServiceItem) => void;
  onOpenQuote: (serviceId?: string, district?: string) => void;
  onOpenAbout: () => void;
  onOpenEmergency: () => void;
  onScrollToSection: (id: string) => void;
}

const TOP_NAV_LINKS = [
  { id: 'hizmetlerimiz', label: 'Hizmetler' },
  { id: 'teknoloji', label: 'Cihazlı Tespit' },
  { id: 'projelerimiz', label: 'Projeler' },
  { id: 'paketler', label: 'Paketler' },
  { id: 'bolgeler', label: 'Bölgeler' },
  { id: 'iletisim', label: 'İletişim' },
] as const;

const CRAFT_PRINCIPLES = [
  {
    num: '01',
    title: 'Temiz İşçilik',
    detail: 'Koruyucu örtü ve robotlu ekipmanla fayans veya zemine zarar vermeden çalışma.',
  },
  {
    num: '02',
    title: 'Uygun Fiyat',
    detail: 'İşlem öncesi net keşif fiyatı; sürpriz ek maliyet olmadan dürüst hizmet.',
  },
  {
    num: '03',
    title: 'Cihazlı Tespit',
    detail: 'Termal kamera, akustik dinleme ve fiber kanal kamerasıyla noktasal çözüm.',
  },
  {
    num: '04',
    title: 'Hızlı Çözüm',
    detail: 'Ankara geneli tüm ilçelerde 30 dk ortalama varışlı 7/24 mobil servis ağı.',
  },
] as const;

interface FloatingCapsuleHeaderProps {
  company: SiteBootstrapPayload['company'];
  onOpenQuote: (serviceId?: string, district?: string) => void;
  onOpenEmergency: () => void;
  onScrollToSection: (id: string) => void;
}

/**
 * Isolated memoized floating rounded capsule navigation bar.
 * Uses native IntersectionObserver (zero forced reflows / zero getBoundingClientRect on scroll)
 * and keeps header scroll state completely isolated from Hero/Services/About subtrees.
 */
const FloatingCapsuleHeader: React.FC<FloatingCapsuleHeaderProps> = React.memo(
  ({ company, onOpenQuote, onOpenEmergency, onScrollToSection }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

    // Lightweight passive scroll flag (only flips at scrollY > 24, zero layout reads!)
    useEffect(() => {
      if (typeof window === 'undefined') return;
      let rafId = 0;

      const updateScrollFlag = () => {
        rafId = 0;
        const y = window.scrollY;
        const nextScrolled = y > 24;
        setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
        if (y < 140) {
          setActiveSectionId((prev) => (prev === null ? prev : null));
        }
      };

      const onScroll = () => {
        if (!rafId) {
          rafId = window.requestAnimationFrame(updateScrollFlag);
        }
      };

      updateScrollFlag();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => {
        window.removeEventListener('scroll', onScroll);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }, []);

    // Off-main-thread IntersectionObserver tracks active section with zero layout thrashing
    useEffect(() => {
      if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
      const visibleMap = new Map<string, boolean>();

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            visibleMap.set(entry.target.id, entry.isIntersecting);
          }
          if (window.scrollY < 140) {
            setActiveSectionId(null);
            return;
          }
          // Pick the first visible nav section in document order
          let nextActive: string | null = null;
          for (const link of TOP_NAV_LINKS) {
            if (visibleMap.get(link.id)) {
              nextActive = link.id;
              break;
            }
          }
          if (nextActive) {
            setActiveSectionId((prev) => (prev === nextActive ? prev : nextActive));
          }
        },
        { rootMargin: '-18% 0px -62% 0px', threshold: 0 }
      );

      for (const link of TOP_NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) observer.observe(el);
      }

      return () => observer.disconnect();
    }, []);

    useEffect(() => {
      if (!mobileMenuOpen) return;
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMobileMenuOpen(false);
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileMenuOpen]);

    const handleNavClick = useCallback(
      (id: string) => {
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          window.setTimeout(() => {
            onScrollToSection(id);
          }, 65);
        } else {
          onScrollToSection(id);
        }
      },
      [mobileMenuOpen, onScrollToSection]
    );

    const handleScrollTop = useCallback(() => {
      handleNavClick('ana-sayfa');
    }, [handleNavClick]);

    return (
      <header className="sticky top-2 sm:top-3 z-50 w-full px-2.5 sm:px-6 lg:px-8 pointer-events-none">
        <div className="relative mx-auto max-w-[1100px] pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE_ARCHITECTURAL }}
            className={`liquid-glass-capsule-nav relative flex h-[48px] lg:h-[58px] items-center justify-between gap-2 lg:gap-6 rounded-full px-2.5 sm:px-4 lg:px-5 ${
              isScrolled ? 'liquid-glass-capsule-nav-scrolled' : ''
            }`}
          >
            {/* Zone 1: Brand Wordmark */}
            <a
              href="#ana-sayfa"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('ana-sayfa');
              }}
              className="relative z-10 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C030] rounded-full pl-0.5"
              aria-label="Güneş Sıhhi Tesisat Ana Sayfa"
            >
              <GunesLogo compact />
            </a>

            {/* Zone 2: Desktop Navigation with Zero-Reflow Pistachio-Gold Active Pill */}
            <nav
              aria-label="Ana menü"
              className="relative z-10 hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 text-[12px] font-semibold tracking-[0.01em] text-[#D8DEE8]"
            >
              {TOP_NAV_LINKS.map((link) => {
                const isCurrent = activeSectionId === link.id;
                return (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.id);
                    }}
                    className={`relative rounded-full px-3 py-1.5 whitespace-nowrap shrink-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${
                      isCurrent
                        ? 'bg-gradient-to-r from-[#D9F99D] via-[#A3E635] to-[#F4C030] text-[#071104] shadow-[0_0_12px_rgba(163,230,53,0.4)]'
                        : 'hover:text-[#F4C030]'
                    }`}
                  >
                    <span className="relative z-10">{link.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Zone 3: Action Controls + Circular Animated Scroll Orb */}
            <div className="relative z-10 flex items-center gap-1.5 shrink-0">
              <a
                href={buildWhatsAppHref(
                  company.whatsappNumber,
                  'Merhaba, Güneş Sıhhi Tesisat hakkında bilgi ve hızlı servis desteği almak istiyorum.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp ile yazın"
                className="liquid-glass-wa inline-flex items-center justify-center gap-1 rounded-full px-2.5 sm:px-3 py-1.5 min-h-[32px] lg:min-h-[36px] text-[10.5px] lg:text-[11.5px] font-bold text-[#ECFDF5] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span className="hidden xs:inline sm:inline">WhatsApp</span>
              </a>

              <a
                href={company.phoneHref}
                className="gold-btn inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 min-h-[32px] lg:min-h-[36px] text-[10.5px] lg:text-[11.5px] font-bold tracking-[0.01em] whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Phone className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                <span className="hidden sm:inline">{company.phoneDisplay}</span>
                <span className="sm:hidden">Ara</span>
              </a>

              <CircularScrollOrb onScrollTop={handleScrollTop} />

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-architectural-menu"
                aria-label={mobileMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
                className="lg:hidden liquid-glass-tile tactile-press inline-flex h-[34px] w-[34px] items-center justify-center rounded-full text-[#F4F6F9] hover:text-[#A3E635] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
              >
                {mobileMenuOpen ? (
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Menu className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </motion.div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.nav
                id="mobile-architectural-menu"
                aria-label="Mobil menü"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
                className="lg:hidden absolute inset-x-0 top-[calc(100%+8px)] z-50 rounded-2xl border border-[#BAE6FD]/30 bg-[#060B14]/96 shadow-[0_24px_54px_rgba(0,0,0,0.88)] overflow-hidden"
              >
                <div className="px-3 py-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    {TOP_NAV_LINKS.map((link, idx) => (
                      <a
                        key={link.id}
                        href={`#${link.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavClick(link.id);
                        }}
                        className="liquid-glass-services-tile flex min-h-[38px] items-center justify-between rounded-xl px-3 py-2 text-[12px] font-semibold text-[#F4F6F9] hover:text-[#A3E635]"
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="font-mono text-[9.5px] text-[#A3E635] tabular-nums">
                            0{idx + 1}
                          </span>
                          <span>{link.label}</span>
                        </span>
                        <ArrowRight className="h-3 w-3 text-[#F4C030]/80" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenQuote();
                      }}
                      className="gold-btn flex min-h-[36px] items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold cursor-pointer"
                    >
                      <span>Teklif Al</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenEmergency();
                      }}
                      className="tactile-press flex min-h-[36px] items-center justify-center rounded-full border border-[#A3E635]/45 bg-[#A3E635]/12 px-3 py-1.5 text-[11.5px] font-semibold text-[#ECFCCB] cursor-pointer"
                    >
                      7/24 Acil Destek
                    </button>
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </header>
    );
  }
);
FloatingCapsuleHeader.displayName = 'FloatingCapsuleHeader';

export const MasterHeroAndServices: React.FC<MasterHeroAndServicesProps> = React.memo(({
  data,
  onSelectService,
  onOpenQuote,
  onOpenAbout,
  onOpenEmergency,
  onScrollToSection,
}) => {
  const [activeServiceId, setActiveServiceId] = useState<string>(
    data.services[0]?.id ?? 'kanal-acma'
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const activeService =
    data.services.find((item) => item.id === activeServiceId) ?? data.services[0];

  return (
    <>
      <FloatingCapsuleHeader
        company={data.company}
        onOpenQuote={onOpenQuote}
        onOpenEmergency={onOpenEmergency}
        onScrollToSection={onScrollToSection}
      />

      {/* ============================================================
          SECTION 1 — HERO: Compact Asymmetric Water-Solar Stage + Sleek Horizontal KPI Ribbon
      ============================================================ */}
      <section
        id="ana-sayfa"
        className="relative -mt-[56px] lg:-mt-[70px] w-full min-h-[410px] sm:min-h-[485px] lg:min-h-[600px] overflow-hidden bg-[#05080D] pt-[56px] lg:pt-[70px]"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.heroVilla}
          priority
          alt="Koyu bazalt taş üzerinde güneş ışığıyla parlayan berrak su ve havada asılı altın su damlaları"
          className="object-[72%_center] lg:object-center"
        />
        <SolarWaterParticles />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,8,13,0.62) 0%, rgba(5,8,13,0.34) 48%, rgba(5,8,13,0.72) 86%, #05080D 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              'linear-gradient(96deg, rgba(5,8,13,0.9) 0%, rgba(5,8,13,0.66) 42%, rgba(5,8,13,0.16) 72%, rgba(5,8,13,0.22) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 lg:h-28 bg-gradient-to-t from-[#05080D] via-[#05080D]/65 to-transparent"
        />

        <div className="relative z-10 mx-auto flex min-h-[355px] sm:min-h-[430px] lg:min-h-[550px] max-w-[1120px] flex-col justify-between px-3 sm:px-6 lg:px-8 pt-5 sm:pt-9 lg:pt-12 pb-4 lg:pb-8">
          {/* Compact Editorial Headline & Dual-Action Row */}
          <div className="max-w-[530px]">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_ARCHITECTURAL }}
              className="inline-flex items-center gap-1.5 font-mono text-[9px] sm:text-[10.5px] tracking-[0.12em] sm:tracking-[0.16em] text-[#F4C030]"
            >
              <LiveBeacon colorClass="bg-[#A3E635]" />
              <Droplets className="h-3 w-3 text-[#38BDF8] shrink-0" aria-hidden="true" />
              <span>ANKARA · KANAL AÇMA, KAÇAK TESPİTİ &amp; SULAMA</span>
            </motion.p>

            <h1 className="balance mt-2 lg:mt-4 font-display text-[26px] sm:text-[38px] lg:text-[50px] font-extrabold leading-[0.98] tracking-[-0.03em] text-[#F8FAFC]">
              <span className="inline lg:block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.05, ease: EASE_ARCHITECTURAL }}
                  className="inline lg:block"
                >
                  GÜNEŞ SIHHİ{' '}
                </motion.span>
              </span>
              <span className="inline lg:block overflow-hidden">
                <motion.span
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.58, delay: 0.12, ease: EASE_ARCHITECTURAL }}
                  className="gold-text-gradient inline lg:block"
                >
                  TESİSAT
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE_ARCHITECTURAL }}
              className="mt-2 lg:mt-4 max-w-[460px] text-[11.5px] sm:text-[13.5px] leading-[1.52] sm:leading-[1.65] text-[#DFE6F0]"
            >
              Kanal görüntüleme ve tıkanıklık açma, sıhhi tesisat ve kombi tesisatı, kırmadan su
              kaçağı tespiti ve otomatik sulama sistemlerinde temiz işçilik, uygun fiyat ve 7/24
              hızlı çözüm.
            </motion.p>

            {/* Sleek Single-Row Action Bar on Mobile & Desktop (Keşif + WhatsApp + Hizmetler) */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.16, ease: EASE_ARCHITECTURAL }}
              className="mt-3.5 lg:mt-6 flex flex-wrap items-center gap-2 sm:gap-3"
            >
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onOpenQuote()}
                className="gold-btn inline-flex min-h-[35px] sm:min-h-[42px] items-center gap-1.5 rounded-full px-3.5 sm:px-5 py-1.5 sm:py-2.5 text-[11px] sm:text-[12.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Ücretsiz Keşif Al</span>
                <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5 stroke-[2.4]" aria-hidden="true" />
              </motion.button>

              <a
                href={buildWhatsAppHref(
                  data.company.whatsappNumber,
                  'Merhaba, Ankara genelinde tesisat/kanal açma/kaçak tespiti için hızlı bilgi alabilir miyim?'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-wa inline-flex min-h-[35px] sm:min-h-[42px] items-center gap-1.5 rounded-full px-3 sm:px-4.5 py-1.5 text-[11px] sm:text-[12.5px] font-bold text-[#ECFDF5] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => onScrollToSection('hizmetlerimiz')}
                className="liquid-glass-tile group inline-flex min-h-[35px] sm:min-h-[40px] items-center gap-1 rounded-full px-3 sm:px-4 py-1.5 text-[11px] sm:text-[12px] font-semibold text-[#F4F6F9] hover:text-[#BAE6FD] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C030]"
              >
                <span>Hizmetler</span>
                <ArrowUpRight
                  className="h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </motion.div>
          </div>

          {/* Slim Horizontal Rectangular KPI Bar — Zero-Transform Crystal Liquid Glass with Optical Refraction */}
          <div className="liquid-glass liquid-glass-refract mt-5 lg:mt-9 rounded-xl lg:rounded-2xl px-2.5 py-2.5 sm:px-5 sm:py-4">
            <GlassShimmerSweep />
            <WaterDropletSheen variant="wide" className="opacity-70" />
            <div className="grid grid-cols-4 items-center divide-x divide-white/12">
              <div className="px-1.5 sm:px-4 text-center lg:text-left">
                <div className="font-display text-[14px] sm:text-[21px] lg:text-[24px] font-bold leading-none text-[#F8FAFC] tabular-nums">
                  <CountUpMetric target={data.stats.yearsExperience} suffix="+ Yıl" />
                </div>
                <p className="mt-1 text-[9px] sm:text-[11px] text-[#CBD5E1] truncate">
                  Deneyim
                </p>
              </div>

              <div className="px-1.5 sm:px-4 text-center lg:text-left">
                <div className="font-display text-[14px] sm:text-[21px] lg:text-[24px] font-bold leading-none text-[#F4C030] tabular-nums">
                  <CountUpMetric target={data.stats.completedProjects} suffix="+" formatLocale />
                </div>
                <p className="mt-1 text-[9px] sm:text-[11px] text-[#CBD5E1] truncate">
                  Çözülen İş
                </p>
              </div>

              <div className="px-1.5 sm:px-4 text-center lg:text-left">
                <div className="font-display text-[14px] sm:text-[21px] lg:text-[24px] font-bold leading-none text-[#7DD3FC] tabular-nums">
                  <CountUpMetric target={30} suffix=" dk" durationMs={900} />
                </div>
                <p className="mt-1 text-[9px] sm:text-[11px] text-[#CBD5E1] truncate">
                  Acil Varış
                </p>
              </div>

              <div className="px-1.5 sm:px-4 text-center lg:text-right">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={onOpenEmergency}
                  className="group inline-flex flex-col items-center lg:items-end cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C030] rounded"
                >
                  <span className="inline-flex items-center gap-1 font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.1em] text-[#A3E635]">
                    <LiveBeacon colorClass="bg-[#A3E635]" />
                    <span>7/24 ACİL</span>
                  </span>
                  <span className="mt-0.5 inline-flex items-center gap-0.5 font-display text-[10.5px] sm:text-[13.5px] font-semibold text-white group-hover:text-[#F4C030] transition-colors whitespace-nowrap">
                    <span>Ekip Çağır</span>
                    <ArrowRight className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 2 — SERVICES (01): Bespoke High-Readability Deep Optical Crystal Glass!
      ============================================================ */}
      <section
        id="hizmetlerimiz"
        aria-label="Hizmetlerimiz"
        className="relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.servicesCopper}
          priority
          alt="Altın güneş ışığıyla arkadan aydınlatılmış koyu cam yüzeyde berrak su damlaları"
          className="object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.44) 20%, rgba(5,8,13,0.6) 80%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-1.5 lg:gap-6 pb-3 lg:pb-5">
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                01 · HİZMET ALANLARIMIZ
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Kanal Görüntüleme, Kombi Tesisatı &amp; Otomatik Sulama
              </h2>
            </div>
            <p className="max-w-[330px] text-[11px] lg:text-[13px] leading-[1.5] text-[#D8E1EC] lg:text-right">
              Temiz işçilik ve uygun fiyatla acil durumlarda kırmadan hızlı çözüm.
            </p>
          </Reveal>
          <BrassLineDraw className="h-[1px] w-full bg-gradient-to-r from-[#38BDF8]/40 via-[#F4C030]/60 to-white/15" />

          <div className="mt-4 lg:mt-7 grid grid-cols-1 lg:grid-cols-12 items-stretch gap-3 lg:gap-7">
            {/* Mobile: 3×2 compact photo-thumb tiles; Desktop: 6 crisp horizontal rows with miniature thumbnails */}
            <StaggerGroup className="lg:col-span-6 grid grid-cols-3 lg:grid-cols-1 gap-1.5 sm:gap-2">
              {data.services.map((service, index) => {
                const isSelected = service.id === activeService?.id;
                const ordinal = String(index + 1).padStart(2, '0');
                const thumbSrc = service.thumbnailUrl || service.mobileImageUrl;
                const thumbFailed = Boolean(failedImages[`thumb-${service.id}`]);
                return (
                  <StaggerItem key={service.id} className="h-full lg:h-auto">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setActiveServiceId(service.id)}
                      aria-pressed={isSelected}
                      className={`group relative flex h-full lg:h-auto w-full flex-col lg:flex-row items-center lg:justify-between gap-1.5 lg:gap-3.5 rounded-lg lg:rounded-xl px-2 py-2 lg:px-3.5 lg:py-2.5 text-center lg:text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C030] ${
                        isSelected
                          ? 'liquid-glass-services-tile-active text-white'
                          : 'liquid-glass-services-tile text-[#E2E8F0] hover:text-white'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row items-center gap-1.5 lg:gap-3 min-w-0 w-full lg:w-auto">
                        <span
                          className={`hidden lg:inline font-mono text-[10.5px] tabular-nums shrink-0 ${
                            isSelected ? 'text-[#F4C030] font-bold' : 'text-[#94A3B8]'
                          }`}
                        >
                          {ordinal}
                        </span>
                        <div
                          className={`relative h-10 w-full sm:h-11 lg:h-11 lg:w-14 shrink-0 overflow-hidden rounded-md lg:rounded-lg border transition-transform duration-200 group-hover:scale-[1.03] ${
                            isSelected
                              ? 'border-[#F4C030]/80 bg-[#0B1220]'
                              : 'border-[#7DD3FC]/30 bg-[#0B1220]'
                          }`}
                        >
                          {thumbSrc && !thumbFailed ? (
                            <>
                              <img
                                src={thumbSrc}
                                alt={service.imageAlt || service.title}
                                loading="eager"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(`thumb-${service.id}`)}
                                className="h-full w-full object-cover object-center"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080D]/55 via-transparent to-transparent"
                              />
                            </>
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0F1B2E] to-[#08101C]">
                              <ServiceIcon
                                iconKey={service.iconKey}
                                className="h-4 w-4 lg:h-5 lg:w-5"
                              />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 w-full">
                          <h3 className="font-display text-[10.5px] sm:text-[12px] lg:text-[14.5px] font-bold leading-tight text-white truncate">
                            <span className="lg:hidden">{service.mobileTitle}</span>
                            <span className="hidden lg:inline">{service.title}</span>
                          </h3>
                          <p className="hidden lg:block mt-0.5 text-[11.5px] text-[#CBD5E1] truncate">
                            {service.subtitle}
                          </p>
                        </div>
                      </div>

                      <ArrowRight
                        className={`hidden lg:block h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                          isSelected
                            ? 'translate-x-0.5 text-[#F4C030]'
                            : 'text-white/45 group-hover:translate-x-1 group-hover:text-white'
                        }`}
                        aria-hidden="true"
                      />
                    </motion.button>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>

            {/* Active Service Bespoke Deep Sapphire-Crystal Liquid Glass Dossier with Visual Preview */}
            {activeService && (
              <ScrollReveal delay={0.04} className="lg:col-span-6 flex">
                <div className="liquid-glass-services-panel flex w-full flex-col justify-between rounded-xl lg:rounded-2xl p-4 sm:p-5 lg:p-5.5">
                  <WaterDropletSheen variant="corner" />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeService.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.22, ease: EASE_ARCHITECTURAL }}
                      className="flex flex-1 flex-col justify-between"
                    >
                      <div>
                        {/* Service Visual Preview Banner */}
                        <div className="relative h-[132px] sm:h-[164px] lg:h-[184px] w-full overflow-hidden rounded-lg lg:rounded-xl border border-white/14 bg-[#070C14]">
                          {activeService.mobileImageUrl &&
                          !failedImages[`hero-${activeService.id}`] ? (
                            <img
                              src={activeService.mobileImageUrl}
                              srcSet={
                                activeService.imageUrl
                                  ? `${activeService.mobileImageUrl} 560w, ${activeService.imageUrl} 960w`
                                  : undefined
                              }
                              sizes="(max-width: 1024px) 100vw, 540px"
                              alt={activeService.imageAlt || activeService.title}
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() => markImageFailed(`hero-${activeService.id}`)}
                              className="h-full w-full object-cover object-center"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#0F1B2E] via-[#0A1322] to-[#05080D]">
                              <ServiceIcon
                                iconKey={activeService.iconKey}
                                className="h-10 w-10"
                              />
                              <span className="font-display text-[13px] font-semibold text-[#E2E8F0]">
                                {activeService.title}
                              </span>
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05080D]/92 via-[#05080D]/30 to-transparent"
                          />
                          <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[9.5px] lg:text-[11px]">
                            <span className="font-mono font-bold tracking-[0.08em] text-[#BAE6FD] truncate">
                              {activeService.subtitle}
                            </span>
                            <span className="tabular-nums text-[#FDE068] font-bold shrink-0">
                              {activeService.estimatedResponse}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 lg:mt-3.5 flex items-center gap-2.5 lg:gap-3">
                          <div className="flex h-8 w-8 lg:h-9.5 lg:w-9.5 shrink-0 items-center justify-center rounded-lg lg:rounded-xl border border-[#F4C030]/60 bg-[#F4C030]/16">
                            <ServiceIcon
                              iconKey={activeService.iconKey}
                              className="h-4 w-4 lg:h-5 lg:w-5"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-[15px] sm:text-[17.5px] lg:text-[19.5px] font-bold leading-tight text-white">
                              {activeService.title}
                            </h3>
                            <p className="text-[11px] lg:text-[12px] font-medium text-[#BAE6FD]">
                              {activeService.warranty}
                            </p>
                          </div>
                        </div>

                        <p className="mt-2.5 lg:mt-3 text-[12px] lg:text-[13px] leading-[1.58] lg:leading-[1.64] text-[#F1F5F9]">
                          {activeService.summary}
                        </p>

                        <ul className="mt-2.5 lg:mt-3.5 grid grid-cols-1 gap-1.5 border-t border-white/14 pt-2.5 lg:pt-3">
                          {activeService.highlights.map((item, idx) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-[11.5px] lg:text-[12.5px] leading-snug text-white"
                            >
                              <span className="font-mono text-[10px] font-bold text-[#A3E635] tabular-nums">
                                0{idx + 1}
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-3.5 lg:mt-5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 border-t border-white/12 pt-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => onOpenQuote(activeService.id)}
                          className="gold-btn inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1.5 rounded-full px-3.5 lg:px-4.5 py-1.5 text-[11px] lg:text-[12px] font-bold whitespace-nowrap cursor-pointer"
                        >
                          <span>Teklif Al</span>
                          <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 stroke-[2.3]" aria-hidden="true" />
                        </motion.button>

                        <a
                          href={buildWhatsAppHref(
                            data.company.whatsappNumber,
                            `Merhaba, ${activeService.title} hizmetiniz hakkında bilgi ve fiyat alabilir miyim?`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="liquid-glass-wa inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[11px] lg:text-[12px] font-bold text-[#ECFDF5] whitespace-nowrap"
                        >
                          <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>

                        <a
                          href={data.company.phoneHref}
                          className="liquid-glass-tile inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1 rounded-full px-3 py-1.5 text-[11px] lg:text-[11.5px] font-semibold text-[#F4F6F9] hover:text-[#F4C030] whitespace-nowrap"
                        >
                          <Phone className="h-3 w-3 text-[#F4C030] shrink-0" aria-hidden="true" />
                          <span>Hemen Ara</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => onSelectService(activeService)}
                          className="tactile-press inline-flex min-h-[34px] lg:min-h-[38px] items-center justify-center gap-1 rounded-full border border-white/22 bg-white/[0.04] px-3 py-1.5 text-[11px] lg:text-[11.5px] font-semibold text-[#F4F6F9] hover:border-[#38BDF8] hover:text-[#BAE6FD] whitespace-nowrap cursor-pointer"
                        >
                          <span>Detaylar</span>
                          <ArrowUpRight className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </ScrollReveal>
            )}
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3 — ABOUT: Compact 2×2 Mobile Bento Grid + Sleek Editorial Header
      ============================================================ */}
      <section
        id="hakkimizda"
        aria-label="Hakkımızda"
        className="relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.aboutCraft}
          alt="Güneş Sıhhi Tesisat ustası hassas su tesisatı kollektör ve bağlantı montajında"
          className="object-[76%_top] lg:object-right"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(5,8,13,0.92) 0%, rgba(5,8,13,0.74) 48%, rgba(5,8,13,0.28) 78%, rgba(5,8,13,0.36) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#05080D] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#05080D] to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <ScrollReveal className="liquid-glass max-w-[560px] rounded-xl lg:rounded-2xl p-4 sm:p-6">
            <WaterDropletSheen variant="corner" />
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                02 · HAKKIMIZDA &amp; TEMİZ İŞÇİLİK
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[29px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Temiz İşçilik, Uygun Fiyat ve Kesin Çözüm
              </h2>
              <p className="mt-2 text-[11.5px] lg:text-[13px] leading-[1.55] text-[#DCE4EE]">
                Ankara genelinde kanal açma, gider açma, su tesisatı, kırmadan su kaçağı tespiti
                ve otomatik sulamada müşteri memnuniyeti önceliğimizdir.
              </p>
            </div>

            {/* 2×2 Side-by-Side Bento Grid on BOTH Mobile & Desktop (zero vertical stacking!) */}
            <div className="mt-3.5 grid grid-cols-2 gap-2.5 lg:gap-4 border-t border-white/12 pt-3.5">
              {CRAFT_PRINCIPLES.map((item) => (
                <div
                  key={item.num}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 lg:p-3"
                >
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-[9.5px] font-semibold text-[#38BDF8] tabular-nums">
                      {item.num}
                    </span>
                    <h3 className="font-display text-[12px] lg:text-[13.5px] font-semibold text-[#F8FAFC] leading-tight">
                      {item.title}
                    </h3>
                  </div>
                  <p className="mt-1 text-[10.5px] lg:text-[11.5px] leading-[1.45] text-[#C5D0DE]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onOpenAbout}
                className="gold-btn inline-flex min-h-[34px] lg:min-h-[38px] items-center gap-1.5 rounded-full px-3.5 sm:px-4 py-1.5 text-[11px] lg:text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Kurumsal Bilgi</span>
                <ArrowRight className="h-3 w-3 lg:h-3.5 lg:w-3.5 stroke-[2.3]" aria-hidden="true" />
              </motion.button>

              <a
                href={data.company.phoneHref}
                className="liquid-glass-tile inline-flex min-h-[34px] lg:min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white hover:text-[#F4C030] whitespace-nowrap"
              >
                <Phone className="h-3 w-3 text-[#F4C030]" aria-hidden="true" />
                <span>Ara</span>
              </a>

              <a
                href={buildWhatsAppHref(
                  data.company.whatsappNumber,
                  'Merhaba, Güneş Sıhhi Tesisat ekibinizle doğrudan görüşmek istiyorum.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-wa inline-flex min-h-[34px] lg:min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold text-[#ECFDF5] whitespace-nowrap"
              >
                <MessageCircle className="h-3 w-3" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
});
MasterHeroAndServices.displayName = 'MasterHeroAndServices';
