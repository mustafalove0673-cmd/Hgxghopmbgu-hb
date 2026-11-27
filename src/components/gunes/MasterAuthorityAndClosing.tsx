import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquarePlus,
  Phone,
  Send,
  Star,
  Truck,
} from 'lucide-react';
import { submitInquiry } from '../../lib/siteApi';
import type { InquiryRecord, SiteBootstrapPayload } from '../../shared/siteTypes';
import { FooterSkylineSvg, GunesLogo, WaterDropletSheen } from './BrandArtwork';
import { ContactQuickBar, buildWhatsAppHref } from './ContactQuickBar';
import type { LegalDocKey } from './LegalModals';
import { MASTER_BACKDROPS } from './masterArtwork';
import {
  AmbientBackdrop,
  BrassLineDraw,
  EASE_ARCHITECTURAL,
  LiveBeacon,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';

interface MasterAuthorityAndClosingProps {
  data: SiteBootstrapPayload;
  onOpenQuote: (serviceId?: string, district?: string) => void;
  onOpenEmergency: () => void;
  onOpenLocation: () => void;
  onOpenReview: () => void;
  onOpenLegal: (doc: LegalDocKey) => void;
  onInquiryCreated?: (record: InquiryRecord) => void;
  onScrollToSection: (id: string) => void;
}

const TECHNICAL_GUIDES = [
  {
    num: '01',
    kicker: 'Acil İlk Adım',
    title: 'Su Kaçağı Belirtileri & İlk Müdahale',
    steps: [
      'Musluklar kapalıyken su sayacının dönüp dönmediğini kontrol edin.',
      'Alt kata damlama veya kabarma varsa ana vanayı hemen kapatın.',
      'Kırmadan termal tespit için 7/24 ekibimize konum iletin.',
    ],
  },
  {
    num: '02',
    kicker: 'Tıkanıklık Önleme',
    title: 'Kanal & Gider Rehberi',
    steps: [
      'Mutfak giderine kızartma yağı veya artık dökmekten kaçının.',
      'Kimyasal açıcı yerine robotlu kırmadan açma tercih edin.',
    ],
  },
  {
    num: '03',
    kicker: '%40 Su Tasarrufu',
    title: 'Otomatik Sulama İpuçları',
    steps: [
      'Sulamayı sabah erken veya gece saatlerine programlayın.',
      'Yağmur sensörü ile yağışlı günlerde suyu otomatik kesin.',
    ],
  },
] as const;

const FOOTER_LINKS = [
  { id: 'ana-sayfa', label: 'Ana Sayfa' },
  { id: 'hizmetlerimiz', label: 'Hizmetler' },
  { id: 'teknoloji', label: 'Cihazlı Tespit' },
  { id: 'projelerimiz', label: 'Projeler' },
  { id: 'paketler', label: 'Paketler' },
  { id: 'bolgeler', label: 'Bölgeler' },
  { id: 'referanslar', label: 'Referanslar' },
  { id: 'iletisim', label: 'İletişim' },
] as const;

export const MasterAuthorityAndClosing: React.FC<MasterAuthorityAndClosingProps> = React.memo(({
  data,
  onOpenQuote,
  onOpenEmergency,
  onOpenLocation,
  onOpenReview,
  onOpenLegal,
  onInquiryCreated,
  onScrollToSection,
}) => {
  const [selectedDistrictId, setSelectedDistrictId] = useState(
    data.districts[0]?.id ?? 'pursaklar'
  );
  const [testimonialPage, setTestimonialPage] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(data.faqs[0]?.id ?? null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<InquiryRecord | null>(null);

  const activeDistrict =
    data.districts.find((d) => d.id === selectedDistrictId) ?? data.districts[0];

  const testimonialsPerPage = 4;
  const maxTestimonialPage = Math.max(
    0,
    Math.ceil(data.testimonials.length / testimonialsPerPage) - 1
  );
  const visibleTestimonials = data.testimonials.slice(
    testimonialPage * testimonialsPerPage,
    testimonialPage * testimonialsPerPage + testimonialsPerPage
  );

  const visibleFaqs = showAllFaqs ? data.faqs : data.faqs.slice(0, 4);

  const handleContactSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const response = await submitInquiry({
        fullName,
        phone,
        message,
        source: 'web-contact',
      });
      setSubmittedRecord(response.inquiry);
      onInquiryCreated?.(response.inquiry);
      setFullName('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Mesajınız gönderilemedi. Lütfen bilgileri kontrol edin.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ============================================================
          SECTION 8 — PACKAGES (Sleek Horizontal Strips on Mobile) & 2×2 CERT BENTO
      ============================================================ */}
      <section
        id="paketler"
        aria-label="Hizmet Paketleri ve Kalite Standartları"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.boilerArchitecture}
          alt="Fırçalanmış bakır ve pirinç su tesisatı kollektör ve vana bağlantıları"
          className="object-center opacity-75"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.48) 20%, rgba(5,8,13,0.7) 80%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-1.5 lg:gap-6 pb-3 lg:pb-5">
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                07 · ŞEFFAF HİZMET PLANLARI
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Uygun Fiyatlı Hizmet Paketleri
              </h2>
            </div>
            <p className="max-w-[330px] text-[11px] lg:text-[13px] leading-[1.5] text-[#D8E1EC] lg:text-right">
              Acil tıkanıklık açmadan kırmadan kaçak tespiti ve otomatik sulamaya kadar net kapsam.
            </p>
          </Reveal>
          <BrassLineDraw className="h-[1px] w-full bg-white/15" />

          {/* Mobile: Sleek Compact Horizontal Rectangular Strips; Desktop: 3-Col Grid */}
          <StaggerGroup className="mt-4 lg:mt-7 grid grid-cols-1 lg:grid-cols-3 gap-2.5 lg:gap-5">
            {data.packages.map((pkg) => (
              <StaggerItem key={pkg.id}>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
                  className={`liquid-glass flex h-full flex-col justify-between rounded-xl lg:rounded-2xl p-3.5 sm:p-5 ${
                    pkg.featured ? 'border-l-2 border-l-[#F4C030] lg:border-l lg:border-t-2 lg:border-t-[#F4C030]' : ''
                  }`}
                >
                  <WaterDropletSheen variant="corner" className="opacity-65" />
                  <div>
                    {/* Mobile Compact Top Row: Title + Action Pill Side-by-Side! */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block truncate font-mono text-[8.5px] lg:text-[9.5px] font-semibold tracking-[0.1em] text-[#F4C030]">
                          {pkg.tier} · {pkg.cadence}
                        </span>
                        <h3 className="mt-0.5 lg:mt-2 font-display text-[14px] lg:text-[17.5px] font-bold leading-snug text-[#F8FAFC]">
                          {pkg.title}
                        </h3>
                        <p className="text-[10.5px] lg:text-[12px] font-medium text-[#7DD3FC]">
                          {pkg.priceLabel}
                        </p>
                      </div>

                      <div className="lg:hidden flex items-center gap-1.5 shrink-0">
                        <a
                          href={buildWhatsAppHref(
                            data.company.whatsappNumber,
                            `Merhaba, ${pkg.title} paketi için bilgi ve fiyat alabilir miyim?`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${pkg.title} WhatsApp`}
                          className="liquid-glass-wa inline-flex h-[30px] w-[30px] items-center justify-center rounded-full text-[#ECFDF5]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={data.company.phoneHref}
                          aria-label={`${pkg.title} Telefon`}
                          className="liquid-glass-tile inline-flex h-[30px] w-[30px] items-center justify-center rounded-full text-[#F4C030]"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenQuote(pkg.serviceId)}
                          className={`inline-flex min-h-[30px] items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-bold whitespace-nowrap cursor-pointer ${
                            pkg.featured
                              ? 'gold-btn'
                              : 'border border-white/22 bg-white/[0.06] text-white'
                          }`}
                        >
                          <span>Teklif</span>
                          <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <ul className="mt-2.5 lg:mt-4 space-y-1.5 lg:space-y-2 border-t border-white/10 pt-2.5 lg:pt-3.5">
                      {pkg.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2 text-[11px] lg:text-[12.5px] leading-snug text-[#E2E8F0]"
                        >
                          <Check
                            className="mt-0.5 h-3 w-3 lg:h-3.5 lg:w-3.5 shrink-0 text-[#F4C030] stroke-[2.5]"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="hidden lg:flex items-center gap-2 mt-5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => onOpenQuote(pkg.serviceId)}
                      className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full py-2 px-3 text-[11.5px] font-bold whitespace-nowrap cursor-pointer ${
                        pkg.featured
                          ? 'gold-btn'
                          : 'tactile-press border border-white/22 bg-white/[0.05] text-[#F8FAFC] hover:border-[#38BDF8] hover:text-[#BAE6FD]'
                      }`}
                    >
                      <span>Teklif Al</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                    <a
                      href={buildWhatsAppHref(
                        data.company.whatsappNumber,
                        `Merhaba, ${pkg.title} paketi hakkında bilgi almak istiyorum.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="liquid-glass-wa inline-flex min-h-[38px] items-center justify-center gap-1 rounded-full px-3 text-[11.5px] font-bold text-[#ECFDF5] whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={data.company.phoneHref}
                      aria-label="Hemen Ara"
                      className="liquid-glass-tile inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full text-[#F4C030]"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGroup>

          {/* Compact 2×2 Certifications Bento on Mobile / 4-Col Desktop */}
          <div id="garanti" className="mt-7 lg:mt-11 border-t border-white/12 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-[15px] lg:text-[21px] font-bold text-[#F8FAFC]">
                Kalite &amp; Müşteri Memnuniyeti Standartlarımız
              </h3>
              <span className="font-mono text-[10px] lg:text-[11px] text-[#7DD3FC] tabular-nums">
                %99.4 Memnuniyet · {data.stats.yearsExperience}+ Yıl
              </span>
            </div>

            <StaggerGroup className="mt-3.5 grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
              {data.certifications.map((cert) => (
                <StaggerItem key={cert.id}>
                  <div className="liquid-glass h-full rounded-xl p-2.5 lg:p-4 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[9px] lg:text-[10px] font-semibold tracking-[0.1em] text-[#7DD3FC]">
                        {cert.code}
                      </span>
                      <Award className="h-3 w-3 lg:h-3.5 lg:w-3.5 text-[#F4C030]/85" aria-hidden="true" />
                    </div>
                    <h4 className="mt-1.5 lg:mt-2 font-display text-[11.5px] lg:text-[13px] font-semibold leading-snug text-[#F8FAFC]">
                      {cert.title}
                    </h4>
                    <p className="mt-0.5 text-[9.5px] lg:text-[11px] text-[#B8C4D4]">
                      {cert.validity}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 9 — ANKARA DISTRICTS: Compact 3×2 District Matrix + Horizontal Dispatch Strip
      ============================================================ */}
      <section
        id="bolgeler"
        aria-label="7/24 Acil Servis ve Ankara Hizmet Bölgeleri"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.cityNightGold}
          alt="Gece altın ışıklarıyla Ankara şehir silueti ve 7/24 mobil tesisat ağı"
          className="object-center opacity-78"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.44) 22%, rgba(5,8,13,0.7) 80%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-8">
            <Reveal className="lg:col-span-5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                <LiveBeacon colorClass="bg-[#A3E635]" />
                <span>08 · ANKARA 7/24 ACİL SERVİS AĞI</span>
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Acil Arızalarda 30 Dakikada Kapınızdayız
              </h2>
              <p className="mt-2 text-[11.5px] lg:text-[13px] leading-[1.55] text-[#DCE4EE]">
                Pursaklar, Keçiören, Çankaya, Yenimahalle, Ümitköy ve İncek başta olmak üzere tüm
                Ankara’ya mobil ekibimizle hızla ulaşıyoruz.
              </p>

              <div className="mt-3.5 grid grid-cols-2 lg:flex items-center gap-2">
                <a
                  href={data.company.phoneHref}
                  className="gold-btn inline-flex min-h-[35px] lg:min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 lg:px-4.5 py-1.5 text-[11px] lg:text-[12px] font-bold whitespace-nowrap tabular-nums"
                >
                  <Phone className="h-3 w-3 lg:h-3.5 lg:w-3.5 stroke-[2.4]" aria-hidden="true" />
                  <span>{data.company.phoneDisplay}</span>
                </a>
                <a
                  href={buildWhatsAppHref(
                    data.company.whatsappNumber,
                    '7/24 acil sıhhi tesisat ve kanal açma desteği rica ediyorum.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-wa inline-flex min-h-[35px] lg:min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] lg:text-[12px] font-bold text-[#ECFDF5] whitespace-nowrap"
                >
                  <MessageCircle className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.04} className="lg:col-span-7 liquid-glass overflow-hidden rounded-xl lg:rounded-2xl p-3.5 sm:p-5">
              <WaterDropletSheen variant="corner" />
              <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-2.5">
                <h3 className="font-display text-[13.5px] lg:text-[16.5px] font-bold text-[#F8FAFC]">
                  Ankara Bölgeleri &amp; Varış Süresi
                </h3>
                <button
                  type="button"
                  onClick={onOpenLocation}
                  className="text-[10.5px] lg:text-[11.5px] font-semibold text-[#F4C030] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Konum →
                </button>
              </div>

              {/* 3×2 Compact Matrix on Mobile & Desktop */}
              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                {data.districts.map((district) => {
                  const isActive = district.id === activeDistrict?.id;
                  return (
                    <motion.button
                      key={district.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedDistrictId(district.id)}
                      aria-pressed={isActive}
                      className={`rounded-lg lg:rounded-xl px-2 py-2 lg:px-3 lg:py-2.5 text-left cursor-pointer ${
                        isActive ? 'liquid-glass-tile-active text-white' : 'liquid-glass-tile text-[#DCE4EE]'
                      }`}
                    >
                      <div className="font-display text-[10.5px] sm:text-[12px] font-semibold leading-tight truncate">
                        {district.name}
                      </div>
                      <div className="mt-0.5 font-mono text-[8.5px] sm:text-[10px] text-[#7DD3FC] tabular-nums">
                        ~{district.etaMinutes} dk · {district.activeTeams} Ekip
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {activeDistrict && (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDistrict.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: EASE_ARCHITECTURAL }}
                    className="mt-3 flex items-center justify-between gap-2 border-t border-white/12 pt-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] lg:text-[11.5px] text-[#E2E8F0] min-w-0">
                      <span className="inline-flex items-center gap-1 font-semibold text-white">
                        <MapPin className="h-3 w-3 text-[#F4C030] shrink-0" aria-hidden="true" />
                        <span className="truncate">{activeDistrict.name}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#7DD3FC] tabular-nums">
                        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                        {activeDistrict.etaMinutes} dk
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-[#CBD5E1] tabular-nums">
                        <Truck className="h-2.5 w-2.5 text-[#F4C030]" aria-hidden="true" />
                        {activeDistrict.activeTeams} Araç
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={buildWhatsAppHref(
                          data.company.whatsappNumber,
                          `Merhaba, ${activeDistrict.name} bölgesi için acil tesisat ekibi talep ediyorum.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="liquid-glass-wa inline-flex min-h-[32px] lg:min-h-[36px] items-center justify-center gap-1 rounded-full px-2.5 sm:px-3 py-1 text-[10.5px] lg:text-[11.5px] font-bold text-[#ECFDF5] whitespace-nowrap"
                      >
                        <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </a>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onOpenQuote('kanal-acma', activeDistrict.name)}
                        className="gold-btn inline-flex min-h-[32px] lg:min-h-[36px] items-center justify-center gap-1 rounded-full px-3.5 py-1 text-[10.5px] lg:text-[11.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Ekip Çağır</span>
                        <ArrowRight className="h-3 w-3 stroke-[2.4]" aria-hidden="true" />
                      </motion.button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 10 — TESTIMONIALS (2-Col Pinterest Masonry!) & ASYMMETRIC GUIDE BENTO
      ============================================================ */}
      <section
        id="referanslar"
        aria-label="Müşteri Yorumları ve Teknik Rehber"
        className="cv-section relative w-full overflow-hidden bg-[#05080D] py-7 sm:py-10 lg:py-14"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.stoneWaterCaustics}
          alt="Koyu traverten taş duvar ve altın su yansımaları"
          className="object-center opacity-80"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.44) 22%, rgba(5,8,13,0.68) 78%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <Reveal className="flex items-end justify-between gap-2 pb-3 lg:pb-5">
            <div>
              <p className="font-mono text-[9px] lg:text-[10.5px] tracking-[0.16em] text-[#F4C030]">
                09 · MÜŞTERİ YORUMLARI
              </p>
              <h2 className="balance mt-1 font-display text-[18px] sm:text-[24px] lg:text-[30px] font-bold leading-[1.12] tracking-[-0.02em] text-[#F8FAFC]">
                Ankara’dan Müşteri Deneyimleri
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {maxTestimonialPage > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setTestimonialPage((p) => Math.max(0, p - 1))}
                    disabled={testimonialPage === 0}
                    aria-label="Önceki yorumlar"
                    className="liquid-glass-tile flex h-8 w-8 items-center justify-center rounded-full text-[#F4C030] disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTestimonialPage((p) => Math.min(maxTestimonialPage, p + 1))}
                    disabled={testimonialPage >= maxTestimonialPage}
                    aria-label="Sonraki yorumlar"
                    className="liquid-glass-tile flex h-8 w-8 items-center justify-center rounded-full text-[#F4C030] disabled:opacity-35 cursor-pointer"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onOpenReview}
                className="liquid-glass-tile inline-flex min-h-[32px] lg:min-h-[36px] items-center gap-1 rounded-full border-[#F4C030]/45 px-3 py-1 text-[10.5px] lg:text-[11.5px] font-semibold text-[#F4C030] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquarePlus className="h-3 w-3" aria-hidden="true" />
                <span>Yorum Yaz</span>
              </motion.button>
            </div>
          </Reveal>
          <BrassLineDraw className="h-[1px] w-full bg-white/15" />

          {/* Mobile: 2-Column Pinterest Masonry Wall! | Desktop: 4-Col Balanced Grid */}
          <div className="mt-4 lg:mt-6 columns-2 gap-2 space-y-2 lg:columns-auto lg:space-y-0 lg:grid lg:grid-cols-4 lg:gap-4">
            {visibleTestimonials.map((review, idx) => (
              <Reveal
                key={review.id}
                as="article"
                delay={idx * 0.035}
                y={14}
                className="liquid-glass break-inside-avoid flex flex-col justify-between rounded-xl lg:rounded-2xl p-3 lg:p-5"
              >
                <WaterDropletSheen variant="corner" className="opacity-60" />
                <div>
                  <div className="flex items-center gap-0.5" aria-label={`${review.rating} yıldız`}>
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className={`h-2.5 w-2.5 lg:h-3 lg:w-3 ${
                          starIdx < review.rating
                            ? 'fill-[#F4C030] text-[#F4C030]'
                            : 'text-white/20'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[10.5px] lg:text-[13px] leading-[1.48] lg:leading-[1.64] text-[#EDF2F7]">
                    “{review.comment}”
                  </p>
                </div>

                <div className="mt-2.5 lg:mt-4 flex items-center gap-2 lg:gap-3 border-t border-white/12 pt-2 lg:pt-3">
                  {review.avatarUrl ? (
                    <div className="h-7 w-7 lg:h-9 lg:w-9 shrink-0 overflow-hidden rounded-full border border-[#F4C030]/55 bg-[#0A111D]">
                      <img
                        src={review.avatarUrl}
                        alt={review.name}
                        width={36}
                        height={36}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-7 w-7 lg:h-9 lg:w-9 shrink-0 items-center justify-center rounded-full border border-[#38BDF8]/45 bg-[#38BDF8]/15 font-display text-[11px] lg:text-[13px] font-bold text-[#BAE6FD]">
                      {review.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-display text-[11px] lg:text-[13px] font-semibold text-[#F8FAFC] truncate">
                      {review.name}
                    </h3>
                    <p className="text-[9px] lg:text-[11px] text-[#94A3B8] truncate">{review.role}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-5 -mx-3 sm:-mx-6 lg:-mx-8">
            <ContactQuickBar
              company={data.company}
              badge="ANKARA GENELİ ANINDA DESTEK"
              headline="Sorunuz mu var? WhatsApp’tan yazın veya tek tıkla ustamızı arayın."
              whatsappText="Merhaba, tesisat ve su kaçağı konusunda bilgi almak istiyorum."
              onOpenQuote={onOpenQuote}
            />
          </div>

          {/* Technical Guide: Asymmetric Bento on Mobile (1 wide strip + 2 side-by-side) */}
          <div id="rehber" className="mt-4 lg:mt-8 border-t border-white/12 pt-6">
            <Reveal>
              <p className="font-mono text-[9px] lg:text-[10px] tracking-[0.16em] text-[#F4C030]">
                10 · PRATİK TESİSAT &amp; SULAMA REHBERİ
              </p>
              <h3 className="balance mt-1 font-display text-[16px] lg:text-[22px] font-bold text-[#F8FAFC]">
                Acil Durumlar &amp; Su Tasarrufu İpuçları
              </h3>
            </Reveal>

            <StaggerGroup className="mt-3.5 grid grid-cols-2 lg:grid-cols-3 gap-2 lg:gap-5">
              {TECHNICAL_GUIDES.map((guide, idx) => (
                <StaggerItem
                  key={guide.num}
                  className={idx === 0 ? 'col-span-2 lg:col-span-1' : 'col-span-1'}
                >
                  <article className="liquid-glass h-full rounded-xl p-3 lg:p-4.5">
                    <span className="font-mono text-[8.5px] lg:text-[9.5px] tracking-[0.12em] text-[#7DD3FC]">
                      {guide.num} · {guide.kicker.toLocaleUpperCase('tr-TR')}
                    </span>
                    <h4 className="mt-1 font-display text-[12.5px] lg:text-[14.5px] font-bold leading-snug text-[#F8FAFC]">
                      {guide.title}
                    </h4>
                    <ol className="mt-2 space-y-1.5">
                      {guide.steps.map((step, sIdx) => (
                        <li
                          key={step}
                          className="flex items-start gap-1.5 text-[10.5px] lg:text-[12px] leading-[1.45] text-[#D8E1EC]"
                        >
                          <span className="font-mono text-[9.5px] font-semibold text-[#F4C030] tabular-nums">
                            {sIdx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </article>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 11 — COMPACT FAQ, HORIZONTAL CONTACT STRIP & FORM + SKYLINE FOOTER
      ============================================================ */}
      <section
        id="sss"
        aria-label="Sıkça Sorulan Sorular ve İletişim"
        className="relative w-full overflow-hidden bg-[#05080D] pt-7 sm:pt-10 lg:pt-14 pb-8"
      >
        <AmbientBackdrop
          src={MASTER_BACKDROPS.obsidianGoldRibbons}
          alt=""
          ariaHidden
          className="object-center opacity-70"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #05080D 0%, rgba(5,8,13,0.48) 18%, rgba(5,8,13,0.78) 82%, #05080D 100%)',
          }}
        />

        <div className="relative z-10 mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-start gap-3.5 lg:gap-6">
            {/* Column 1: Compact FAQ Accordion */}
            <Reveal className="lg:col-span-4 liquid-glass rounded-xl lg:rounded-2xl p-3.5 sm:p-5">
              <p className="font-mono text-[9px] lg:text-[10px] tracking-[0.14em] text-[#F4C030]">
                SIKÇA SORULAN SORULAR
              </p>
              <h2 className="mt-1 font-display text-[16px] lg:text-[20px] font-bold text-[#F8FAFC]">
                Merak Edilenler
              </h2>

              <div className="mt-3 divide-y divide-white/12 border-y border-white/12">
                {visibleFaqs.map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div key={faq.id}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        aria-expanded={isOpen}
                        className="flex min-h-[36px] w-full items-center justify-between gap-2 py-2 text-left text-[11.5px] lg:text-[12.5px] font-medium text-[#EDF2F7] transition-colors hover:text-[#F4C030] cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[#38BDF8] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#F4C030]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
                            className="overflow-hidden"
                          >
                            <p className="pb-2.5 text-[11px] leading-[1.55] text-[#CBD5E1]">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5">
                <button
                  type="button"
                  onClick={() => setShowAllFaqs((prev) => !prev)}
                  className="inline-flex min-h-[28px] items-center gap-1 text-[11px] font-semibold text-[#F4C030] hover:underline cursor-pointer"
                >
                  <span>{showAllFaqs ? 'Daha Az Göster' : 'Tüm Sorular'}</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </Reveal>

            {/* Column 2: Compact Horizontal Contact Strip on Mobile / Panel on Desktop */}
            <div id="iletisim" className="lg:col-span-4 scroll-mt-20">
            <Reveal delay={0.05} className="liquid-glass rounded-xl lg:rounded-2xl p-3.5 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[9px] lg:text-[10px] tracking-[0.14em] text-[#7DD3FC]">
                    DOĞRUDAN İLETİŞİM
                  </p>
                  <h2 className="mt-0.5 font-display text-[16px] lg:text-[20px] font-bold text-[#F8FAFC]">
                    Bize Ulaşın
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQuote()}
                  className="gold-btn lg:hidden inline-flex min-h-[32px] items-center gap-1 rounded-full px-3.5 py-1 text-[10.5px] font-bold whitespace-nowrap cursor-pointer"
                >
                  <span>Teklif Al</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 lg:grid-cols-1 gap-1.5 lg:gap-2">
                <a
                  href={data.company.phoneHref}
                  className="liquid-glass-tile flex flex-col lg:flex-row items-center lg:justify-start gap-1 lg:gap-2.5 rounded-lg px-2 py-2 lg:px-3 text-center lg:text-left hover:text-[#F4C030] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#F4C030] shrink-0" aria-hidden="true" />
                  <span className="text-[10.5px] lg:text-[12.5px] font-semibold text-white tabular-nums truncate max-w-full">
                    <span className="lg:hidden">Telefon</span>
                    <span className="hidden lg:inline">{data.company.phoneDisplay}</span>
                  </span>
                </a>
                <a
                  href={buildWhatsAppHref(
                    data.company.whatsappNumber,
                    'Merhaba, Güneş Sıhhi Tesisat ile iletişime geçmek istiyorum.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="liquid-glass-wa flex flex-col lg:flex-row items-center lg:justify-start gap-1 lg:gap-2.5 rounded-lg px-2 py-2 lg:px-3 text-center lg:text-left text-[#ECFDF5] transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-[10.5px] lg:text-[12.5px] font-bold truncate max-w-full">
                    <span className="lg:hidden">WhatsApp</span>
                    <span className="hidden lg:inline">WhatsApp’tan Hızlı Yaz</span>
                  </span>
                </a>
                <a
                  href={`mailto:${data.company.email}`}
                  className="liquid-glass-tile flex flex-col lg:flex-row items-center lg:justify-start gap-1 lg:gap-2.5 rounded-lg px-2 py-2 lg:px-3 text-center lg:text-left hover:text-[#F4C030] transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
                  <span className="text-[10.5px] lg:text-[12.5px] text-[#EDF2F7] truncate max-w-full">
                    <span className="lg:hidden">E-Posta</span>
                    <span className="hidden lg:inline">{data.company.email}</span>
                  </span>
                </a>
                <button
                  type="button"
                  onClick={onOpenLocation}
                  className="liquid-glass-tile flex flex-col lg:flex-row items-center lg:justify-start gap-1 lg:gap-2.5 rounded-lg px-2 py-2 lg:px-3 text-center lg:text-left hover:text-[#F4C030] transition-colors cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#F4C030] shrink-0" aria-hidden="true" />
                  <span className="text-[10.5px] lg:text-[12.5px] text-[#EDF2F7] truncate max-w-full">
                    <span className="lg:hidden">Ankara</span>
                    <span className="hidden lg:inline">{data.company.location}</span>
                  </span>
                </button>
              </div>

              <div className="hidden lg:block mt-4">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onOpenQuote()}
                  className="gold-btn inline-flex min-h-[38px] items-center gap-2 rounded-full px-4.5 py-2 text-[12px] font-bold whitespace-nowrap cursor-pointer"
                >
                  <span>Detaylı Teklif Formu</span>
                  <ArrowRight className="h-3.5 w-3.5 stroke-[2.3]" aria-hidden="true" />
                </motion.button>
              </div>
            </Reveal>
            </div>

            {/* Column 3: Compact 2-Column Top Persistent Contact Form */}
            <Reveal delay={0.04} className="lg:col-span-4 liquid-glass overflow-hidden rounded-xl lg:rounded-2xl p-3.5 sm:p-5">
              <WaterDropletSheen variant="corner" />
              <p className="font-mono text-[9px] lg:text-[10px] tracking-[0.14em] text-[#F4C030]">
                HIZLI GERİ ARAMA TALEBİ
              </p>

              {submittedRecord ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-3 flex flex-col justify-between rounded-xl border border-emerald-400/35 bg-emerald-950/40 p-3.5"
                >
                  <div>
                    <p className="font-mono text-[9.5px] font-semibold tracking-[0.14em] text-emerald-300">
                      KAYIT OLUŞTURULDU
                    </p>
                    <h3 className="mt-1 font-display text-[15px] font-bold text-white">
                      Mesajınız Bize Ulaştı
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-emerald-100/85">
                      Takip Kodunuz:{' '}
                      <strong className="font-mono text-[#F4C030]">
                        {submittedRecord.referenceCode}
                      </strong>
                      . Ekibimiz en kısa sürede sizi arayacaktır.
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a
                      href={buildWhatsAppHref(
                        data.company.whatsappNumber,
                        `Merhaba, web sitesinden talep oluşturdum (${submittedRecord.referenceCode}). İsim: ${submittedRecord.fullName}, Tel: ${submittedRecord.phone}. Not: ${submittedRecord.message}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="liquid-glass-wa inline-flex min-h-[30px] items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-bold text-[#ECFDF5]"
                    >
                      <MessageCircle className="h-3 w-3" aria-hidden="true" />
                      <span>WhatsApp’tan da İlet</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="text-[11px] font-semibold text-[#F4C030] hover:underline cursor-pointer"
                    >
                      Yeni Mesaj Gönder
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleContactSubmit} className="mt-3 space-y-2" noValidate>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                    <div>
                      <label htmlFor="master-contact-name" className="sr-only">
                        Adınız Soyadınız
                      </label>
                      <input
                        id="master-contact-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Adınız Soyadınız"
                        required
                        className="min-h-[36px] w-full rounded-lg border border-white/16 bg-[#060C16]/65 px-3 py-1.5 text-[12px] text-white placeholder:text-white/45 focus:border-[#38BDF8] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="master-contact-phone" className="sr-only">
                        Telefon Numaranız
                      </label>
                      <input
                        id="master-contact-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Telefon Numaranız"
                        required
                        className="min-h-[36px] w-full rounded-lg border border-white/16 bg-[#060C16]/65 px-3 py-1.5 text-[12px] text-white placeholder:text-white/45 focus:border-[#38BDF8] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="master-contact-message" className="sr-only">
                      Mesajınız
                    </label>
                    <textarea
                      id="master-contact-message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tıkanıklık, su kaçağı veya sulama talebinizi yazın..."
                      required
                      className="w-full resize-none rounded-lg border border-white/16 bg-[#060C16]/65 px-3 py-2 text-[12px] text-white placeholder:text-white/45 focus:border-[#38BDF8] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-red-400/35 bg-red-950/50 px-2.5 py-1.5 text-[11px] text-red-200"
                    >
                      {formError}
                    </p>
                  )}

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={submitting}
                    className="gold-btn flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-[11.5px] font-bold cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="h-3 w-3 stroke-[2.3]" aria-hidden="true" />
                    )}
                    <span>{submitting ? 'Gönderiliyor...' : 'Gönder'}</span>
                  </motion.button>

                  <p className="text-[10px] leading-snug text-[#94A3B8]">
                    Göndererek{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegal('kvkk')}
                      className="text-[#A3E635] underline hover:text-white cursor-pointer"
                    >
                      KVKK Aydınlatma Metni
                    </button>{' '}
                    ve{' '}
                    <button
                      type="button"
                      onClick={() => onOpenLegal('gizlilik')}
                      className="text-[#A3E635] underline hover:text-white cursor-pointer"
                    >
                      Gizlilik Politikası
                    </button>
                    ’nı kabul etmiş olursunuz.
                  </p>
                </form>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================================================
          COMPACT ARCHITECTURAL FOOTER WITH LEGAL TEXTS & AQUA-GOLD SKYLINE
      ============================================================ */}
      <footer className="relative w-full overflow-hidden border-t border-white/10 bg-[#04070C] pt-6 pb-24 sm:pb-18">
        <div className="relative z-10 mx-auto flex max-w-[1120px] flex-col lg:flex-row items-center justify-between gap-3.5 lg:gap-6 px-3 sm:px-6 lg:px-8">
          <a
            href="#ana-sayfa"
            onClick={(e) => {
              e.preventDefault();
              onScrollToSection('ana-sayfa');
            }}
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C030] rounded"
            aria-label="Güneş Sıhhi Tesisat Yukarı Çık"
          >
            <GunesLogo compact />
          </a>

          <div className="flex flex-col items-center">
            <nav
              aria-label="Alt menü"
              className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[10.5px] text-[#CBD5E1]"
            >
              {FOOTER_LINKS.map((item, idx) => (
                <React.Fragment key={item.id}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="hidden sm:inline text-white/20">
                      ·
                    </span>
                  )}
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onScrollToSection(item.id);
                    }}
                    className="hover:text-[#F4C030] transition-colors whitespace-nowrap"
                  >
                    {item.label}
                  </a>
                </React.Fragment>
              ))}
            </nav>

            <nav
              aria-label="Yasal metinler"
              className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] text-[#94A3B8]"
            >
              <button
                type="button"
                onClick={() => onOpenLegal('kvkk')}
                className="hover:text-[#A3E635] transition-colors cursor-pointer"
              >
                KVKK Aydınlatma Metni
              </button>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <button
                type="button"
                onClick={() => onOpenLegal('gizlilik')}
                className="hover:text-[#A3E635] transition-colors cursor-pointer"
              >
                Gizlilik Politikası
              </button>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <button
                type="button"
                onClick={() => onOpenLegal('cerez')}
                className="hover:text-[#A3E635] transition-colors cursor-pointer"
              >
                Çerez Politikası
              </button>
              <span aria-hidden="true" className="text-white/20">
                ·
              </span>
              <button
                type="button"
                onClick={() => onOpenLegal('kullanim')}
                className="hover:text-[#A3E635] transition-colors cursor-pointer"
              >
                Kullanım Koşulları
              </button>
            </nav>

            <p className="mt-1.5 text-center text-[10px] text-white/45">
              © {new Date().getFullYear()} {data.company.name} · Ankara Geneli Kanal Açma, Su Kaçağı
              Tespiti &amp; Otomatik Sulama.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={buildWhatsAppHref(
                data.company.whatsappNumber,
                'Merhaba, 7/24 tesisat servisi için bilgi almak istiyorum.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-wa inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1 text-[10.5px] font-bold text-[#ECFDF5] whitespace-nowrap"
            >
              <MessageCircle className="h-3 w-3" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={onOpenEmergency}
              className="liquid-glass-tile inline-flex min-h-[32px] items-center gap-1.5 rounded-full border-[#F4C030]/45 px-3.5 py-1 text-[10.5px] font-bold text-[#F4C030] whitespace-nowrap cursor-pointer"
            >
              <span>7/24 Acil</span>
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute right-0 bottom-0 left-0 opacity-65">
          <FooterSkylineSvg />
        </div>
      </footer>
    </>
  );
});
MasterAuthorityAndClosing.displayName = 'MasterAuthorityAndClosing';
