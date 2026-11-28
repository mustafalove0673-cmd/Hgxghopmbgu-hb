import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import type {
  ProjectItem,
  QuoteRequestRecord,
  ServiceItem,
  SiteBootstrapPayload,
  TestimonialItem,
} from '../../shared/siteTypes';
import {
  ApiValidationError,
  submitCustomerReview,
  submitQuoteRequest,
} from '../../lib/siteApi';
import { ServiceIcon } from './BrandArtwork';
import { buildWhatsAppHref } from './ContactQuickBar';
import type { LegalDocKey } from './LegalModals';
import { EASE_ARCHITECTURAL } from './MotionPrimitives';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
}

function ModalShell({
  title,
  subtitle,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalShellProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/82 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: EASE_ARCHITECTURAL }}
        className={`w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto obsidian-glass-card rounded-2xl border border-[#F8C317]/40 p-5 sm:p-6 shadow-[0_24px_64px_rgba(0,0,0,0.9)]`}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <h3 className="font-display font-extrabold text-[20px] sm:text-[22px] text-[#F8C317] leading-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[13px] text-[#CBD5E1]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Pencereyi kapat"
            className="tactile-press shrink-0 w-9 h-9 rounded-full border border-white/15 bg-white/5 hover:border-[#F8C317]/60 text-[#E2E8F0] hover:text-[#F8C317] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </motion.div>
    </div>
  );
}

export function QuoteModal({
  company,
  services,
  initialServiceId,
  initialDistrict,
  onClose,
  onOpenLegal,
  onCreated,
}: {
  company: SiteBootstrapPayload['company'];
  services: ServiceItem[];
  initialServiceId?: string;
  initialDistrict?: string;
  onClose: () => void;
  onOpenLegal?: (doc: LegalDocKey) => void;
  onCreated?: (quote: QuoteRequestRecord) => void;
}) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState(initialDistrict || '');
  const [serviceId, setServiceId] = useState(
    initialServiceId || services[0]?.id || 'kanal-acma'
  );
  const [urgency, setUrgency] = useState<'normal' | 'urgent-24-7'>('normal');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdQuote, setCreatedQuote] = useState<QuoteRequestRecord | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await submitQuoteRequest({
        fullName,
        phone,
        district,
        serviceId,
        urgency,
        notes,
      });
      setCreatedQuote(res.quote);
      onCreated?.(res.quote);
    } catch (err) {
      if (err instanceof ApiValidationError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors);
      } else {
        setError('Teklif talebi kaydedilemedi. Lütfen tekrar deneyin.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Ücretsiz Keşif ve Teklif Al"
      subtitle="Bilgilerinizi bırakın, uzman tesisat ekibimiz aynı gün dönüş yapsın."
      onClose={onClose}
    >
      {createdQuote ? (
        <div role="status" className="text-center py-4 space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#F8C317]/15 border border-[#F8C317]/50 text-[#F8C317] mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h4 className="font-display font-bold text-[19px] text-white">
            Teklif Talebiniz Oluşturuldu
          </h4>
          <p className="text-[13.5px] text-[#CBD5E1] leading-relaxed">
            <strong className="text-white">{createdQuote.serviceTitle}</strong> için{' '}
            <strong className="text-white">{createdQuote.district}</strong> bölgesindeki talebiniz
            ekibimize iletildi.
          </p>
          <div className="inline-block px-3.5 py-1.5 rounded-lg bg-[#090B10] border border-[#F8C317]/35 font-mono text-[13px] text-[#F8C317]">
            Teklif Kodu: {createdQuote.referenceCode}
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={buildWhatsAppHref(
                company.whatsappNumber,
                `Merhaba, teklif talebi oluşturdum (${createdQuote.referenceCode}). Hizmet: ${createdQuote.serviceTitle}, Bölge: ${createdQuote.district}, Ad: ${createdQuote.fullName}, Tel: ${createdQuote.phone}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass-wa inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-bold text-[#ECFDF5]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp’tan da İlet</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="gold-btn px-6 py-2.5 rounded-full text-[13.5px] font-bold cursor-pointer"
            >
              Tamam
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="quote-name" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
                Ad Soyad
              </label>
              <input
                id="quote-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Örn. Emre Aydın"
                className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
              />
              {fieldErrors.fullName && (
                <p role="alert" className="mt-1 text-[11.5px] text-red-400">
                  {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="quote-phone" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
                Telefon Numarası
              </label>
              <input
                id="quote-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0507 642 02 17"
                className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
              />
              {fieldErrors.phone && (
                <p role="alert" className="mt-1 text-[11.5px] text-red-400">
                  {fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="quote-service" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
                Hizmet Türü
              </label>
              <select
                id="quote-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[#0D1017] text-white">
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="quote-district" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
                İlçe / Semt (Ankara)
              </label>
              <input
                id="quote-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="Örn. Çankaya, İncek"
                className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
              />
              {fieldErrors.district && (
                <p role="alert" className="mt-1 text-[11.5px] text-red-400">
                  {fieldErrors.district}
                </p>
              )}
            </div>
          </div>

          <div>
            <span className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1.5">
              Öncelik Durumu
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setUrgency('normal')}
                className={`py-2 px-3 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
                  urgency === 'normal'
                    ? 'border-[#F8C317] bg-[#F8C317]/15 text-[#F8C317]'
                    : 'border-white/15 bg-[#12151E] text-[#CBD5E1]'
                }`}
              >
                Planlı Keşif
              </button>
              <button
                type="button"
                onClick={() => setUrgency('urgent-24-7')}
                className={`py-2 px-3 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
                  urgency === 'urgent-24-7'
                    ? 'border-[#F8C317] bg-[#F8C317]/15 text-[#F8C317]'
                    : 'border-white/15 bg-[#12151E] text-[#CBD5E1]'
                }`}
              >
                7/24 Acil Müdahale
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="quote-notes" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
              İş Detayı
            </label>
            <textarea
              id="quote-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Yapılacak tesisat işini veya arızayı kısaca açıklayın..."
              className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] resize-none focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
            />
            {fieldErrors.notes && (
              <p role="alert" className="mt-1 text-[11.5px] text-red-400">
                {fieldErrors.notes}
              </p>
            )}
          </div>

          {error && Object.keys(fieldErrors).length === 0 && (
            <p role="alert" className="text-[12.5px] text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="gold-btn w-full py-3 rounded-full text-[14.5px] font-bold disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Kaydediliyor...' : 'Teklif Talebini Gönder'}
          </button>

          {onOpenLegal && (
            <p className="text-center text-[11px] text-[#94A3B8]">
              Talebinizi göndererek{' '}
              <button
                type="button"
                onClick={() => onOpenLegal('kvkk')}
                className="text-[#A3E635] underline hover:text-white cursor-pointer"
              >
                KVKK Aydınlatma Metni
              </button>
              ’ni onaylamış olursunuz.
            </p>
          )}
        </form>
      )}
    </ModalShell>
  );
}

export function ServiceDetailModal({
  service,
  onClose,
  onRequestQuote,
}: {
  service: ServiceItem;
  onClose: () => void;
  onRequestQuote: (serviceId: string) => void;
}) {
  return (
    <ModalShell
      title={service.title}
      subtitle={service.subtitle}
      onClose={onClose}
    >
      <div className="space-y-4">
        {service.mobileImageUrl && (
          <div className="relative h-40 sm:h-48 w-full overflow-hidden rounded-xl border border-white/12 bg-[#0A0E17]">
            <img
              src={service.imageUrl || service.mobileImageUrl}
              alt={service.imageAlt || service.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0E17]/80 via-transparent to-transparent"
            />
          </div>
        )}

        <div className="flex items-center gap-4 p-4 rounded-xl bg-[#10131C] border border-[#F8C317]/25">
          <ServiceIcon iconKey={service.iconKey} className="w-11 h-11 shrink-0" />
          <p className="text-[13.5px] leading-relaxed text-[#E2E8F0]">{service.summary}</p>
        </div>

        <ul className="space-y-2">
          {service.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2.5 text-[13.5px] text-[#F1F5F9]">
              <span className="w-5 h-5 rounded-full bg-[#F8C317] text-[#07080B] flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <div className="rounded-xl bg-[#0C0F16] border border-white/10 p-3">
            <span className="flex items-center gap-1.5 text-[11.5px] text-[#94A3B8]">
              <Clock className="w-3.5 h-3.5 text-[#F8C317]" />
              Müdahale Süresi
            </span>
            <p className="mt-1 font-display font-bold text-[14px] text-white">
              {service.estimatedResponse}
            </p>
          </div>
          <div className="rounded-xl bg-[#0C0F16] border border-white/10 p-3">
            <span className="flex items-center gap-1.5 text-[11.5px] text-[#94A3B8]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F8C317]" />
              Garanti Kapsamı
            </span>
            <p className="mt-1 font-display font-bold text-[14px] text-white">
              {service.warranty}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRequestQuote(service.id)}
          className="gold-btn w-full py-3 rounded-full text-[14.5px] font-bold cursor-pointer"
        >
          Bu Hizmet İçin Teklif Al
        </button>
      </div>
    </ModalShell>
  );
}

export function ProjectDetailModal({
  project,
  onClose,
  onRequestQuote,
}: {
  project: ProjectItem;
  onClose: () => void;
  onRequestQuote: () => void;
}) {
  return (
    <ModalShell
      title={project.title}
      subtitle={`${project.category} • ${project.location} (${project.year})`}
      onClose={onClose}
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        <div className="rounded-xl overflow-hidden border border-[#F8C317]/30 aspect-[16/10] bg-[#0B0D12]">
          <img
            src={project.imageUrl}
            srcSet={
              project.mobileImageUrl
                ? `${project.mobileImageUrl} 640w, ${project.imageUrl} 1080w`
                : undefined
            }
            sizes="(max-width: 640px) 100vw, 560px"
            alt={project.title}
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>

        <p className="text-[13px] leading-relaxed text-[#E2E8F0]">{project.summary}</p>

        <div className="space-y-2">
          <h4 className="font-display font-bold text-[13px] text-[#F8C317]">
            Proje Kapsamında Yapılan Uygulamalar
          </h4>
          <ul className="space-y-2">
            {project.deliverables.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-[12.5px] text-[#F1F5F9]">
                <span className="w-4 h-4 rounded-full bg-[#F8C317] text-[#07080B] flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={onRequestQuote}
          className="gold-btn w-full py-2.5 rounded-full text-[13px] font-bold cursor-pointer"
        >
          Benzer Proje İçin Teklif İste
        </button>
      </div>
    </ModalShell>
  );
}

export function AboutDetailModal({
  stats,
  onClose,
  onOpenQuote,
}: {
  stats: SiteBootstrapPayload['stats'];
  onClose: () => void;
  onOpenQuote: () => void;
}) {
  return (
    <ModalShell
      title="Güneş Sıhhi Tesisat Hakkında"
      subtitle="Ankara genelinde kanal açma, gider açma, kırmadan su kaçağı tespiti ve otomatik sulama"
      onClose={onClose}
    >
      <div className="space-y-4">
        <p className="text-[13px] leading-relaxed text-[#E2E8F0]">
          Güneş Sıhhi Tesisat olarak Ankara genelinde kanal tıkanıklığı açma, gider açma, su
          tesisatı, kırmadan su kaçağı tespiti ve otomatik sulama sistemleri alanında hizmet
          veriyoruz. Temiz işçilik, uygun fiyat ve müşteri memnuniyeti önceliğimizdir; acil
          durumlarda 7/24 hızlı çözüm sunuyoruz.
        </p>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-[#0D1017] border border-[#F8C317]/25 p-3">
            <span className="font-display font-extrabold text-[22px] text-[#F8C317] tabular-nums">
              {stats.yearsExperience}+
            </span>
            <p className="text-[11.5px] text-[#CBD5E1] mt-0.5">Yıl Deneyim</p>
          </div>
          <div className="rounded-xl bg-[#0D1017] border border-[#F8C317]/25 p-3">
            <span className="font-display font-extrabold text-[22px] text-[#F8C317] tabular-nums">
              {stats.completedProjects}+
            </span>
            <p className="text-[11.5px] text-[#CBD5E1] mt-0.5">Tamamlanan İş</p>
          </div>
          <div className="rounded-xl bg-[#0D1017] border border-[#F8C317]/25 p-3">
            <span className="font-display font-extrabold text-[22px] text-[#F8C317]">7/24</span>
            <p className="text-[11.5px] text-[#CBD5E1] mt-0.5">Acil Servis</p>
          </div>
        </div>

        <div className="rounded-xl bg-[#10131B] border border-white/10 p-3.5 flex items-start gap-3">
          <Award className="w-5 h-5 text-[#F8C317] shrink-0 mt-0.5" />
          <p className="text-[12.5px] text-[#CBD5E1] leading-relaxed">
            TSE Sıhhi Tesisat Hizmet Yeterlilik Belgesi, FLIR termal kamera, dijital akustik
            dinleme ve HD fiber kanal görüntüleme parkuruyla garantili temiz işçilik.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenQuote}
          className="gold-btn w-full py-3 rounded-full text-[14.5px] font-bold cursor-pointer"
        >
          Ücretsiz Keşif Planla
        </button>
      </div>
    </ModalShell>
  );
}

export function EmergencyLocationModal({
  company,
  mode,
  onClose,
  onOpenQuote,
}: {
  company: SiteBootstrapPayload['company'];
  mode: 'emergency' | 'location';
  onClose: () => void;
  onOpenQuote: () => void;
}) {
  return (
    <ModalShell
      title={mode === 'emergency' ? '7/24 Acil Sıhhi Tesisat Desteği' : 'Hizmet Bölgesi & İletişim'}
      subtitle={
        mode === 'emergency'
          ? 'Kanal taşması, gider tıkanıklığı ve acil su patlaklarında 30-45 dakikada kapınızdayız.'
          : 'Ankara geneli tüm ilçelere 7/24 mobil sıhhi tesisat, kanal açma ve sulama servis ağı.'
      }
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-[#10131C] border border-[#F8C317]/30 p-4 space-y-2.5">
          <div className="flex items-center gap-3 text-[15px] font-bold text-white tabular-nums">
            <Phone className="w-4 h-4 text-[#F8C317]" />
            <span>{company.phoneDisplay}</span>
          </div>
          <div className="flex items-start gap-3 text-[13.5px] text-[#CBD5E1]">
            <MapPin className="w-4 h-4 text-[#F8C317] shrink-0 mt-0.5" />
            <span>{company.addressDetail}</span>
          </div>
          <div className="flex items-center gap-3 text-[13px] text-[#CBD5E1]">
            <Clock className="w-4 h-4 text-[#F8C317]" />
            <span>{company.workingHours}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <a
            href={company.phoneHref}
            className="gold-btn py-3 px-4 rounded-full text-[14px] font-bold inline-flex items-center justify-center gap-2"
          >
            <Phone className="w-4 h-4" />
            <span>Hemen Ara</span>
          </a>
          <a
            href={`https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(
              'Acil tesisat desteği için yazıyorum.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="tactile-press py-3 px-4 rounded-full border border-[#F8C317]/50 bg-[#121620] text-[#F8C317] text-[14px] font-bold inline-flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          onClick={onOpenQuote}
          className="w-full py-2.5 text-[13px] font-semibold text-[#CBD5E1] hover:text-[#F8C317] transition-colors cursor-pointer"
        >
          Çevrimiçi Teklif Formunu Aç →
        </button>
      </div>
    </ModalShell>
  );
}

export function ReviewModal({
  onClose,
  onOpenLegal,
  onCreated,
}: {
  onClose: () => void;
  onOpenLegal?: (doc: LegalDocKey) => void;
  onCreated: (testimonials: TestimonialItem[]) => void;
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await submitCustomerReview({ name, role, rating, comment });
      onCreated(res.testimonials);
      onClose();
    } catch (err) {
      if (err instanceof ApiValidationError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors);
      } else {
        setError('Yorum kaydedilemedi. Lütfen tekrar deneyin.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Müşteri Yorumu Bırakın"
      subtitle="Güneş Tesisat hizmet deneyiminizi diğer müşterilerimizle paylaşın."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div>
          <span className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1.5">
            Değerlendirme Puanı
          </span>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} yıldız`}
                className="p-1 cursor-pointer"
              >
                <Star
                  className={`w-6 h-6 ${
                    star <= rating ? 'fill-[#F8C317] text-[#F8C317]' : 'text-white/25'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="review-name" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
              Adınız Soyadınız
            </label>
            <input
              id="review-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn. Selin Aksoy"
              className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
            />
            {fieldErrors.name && (
              <p role="alert" className="mt-1 text-[11.5px] text-red-400">
                {fieldErrors.name}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="review-role" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
              İlçe / Hizmet (Opsiyonel)
            </label>
            <input
              id="review-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Örn. Pursaklar • Kanal Açma"
              className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
            />
          </div>
        </div>

        <div>
          <label htmlFor="review-comment" className="block text-[12.5px] font-medium text-[#CBD5E1] mb-1">
            Yorumunuz
          </label>
          <textarea
            id="review-comment"
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Hizmetimiz hakkındaki deneyiminizi yazın..."
            className="w-full rounded-lg bg-[#12151E] border border-white/15 px-3.5 py-2.5 text-[14px] text-white placeholder-[#94A3B8] resize-none focus:outline-none focus:ring-2 focus:ring-[#F8C317]/60"
          />
          {fieldErrors.comment && (
            <p role="alert" className="mt-1 text-[11.5px] text-red-400">
              {fieldErrors.comment}
            </p>
          )}
        </div>

        {error && Object.keys(fieldErrors).length === 0 && (
          <p role="alert" className="text-[12.5px] text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="gold-btn w-full py-3 rounded-full text-[14.5px] font-bold disabled:opacity-60 cursor-pointer"
        >
          {submitting ? 'Yayınlanıyor...' : 'Yorumu Yayınla'}
        </button>

        {onOpenLegal && (
          <p className="text-center text-[11px] text-[#94A3B8]">
            Yorumunuzu paylaşarak{' '}
            <button
              type="button"
              onClick={() => onOpenLegal('kvkk')}
              className="text-[#A3E635] underline hover:text-white cursor-pointer"
            >
              KVKK Aydınlatma Metni
            </button>
            ’ni kabul etmiş olursunuz.
          </p>
        )}
      </form>
    </ModalShell>
  );
}
