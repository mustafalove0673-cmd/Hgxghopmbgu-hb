import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MessageCircle, Phone } from 'lucide-react';
import type { SiteBootstrapPayload } from '../../shared/siteTypes';
import {
  EASE_ARCHITECTURAL,
  GlassShimmerSweep,
  LiveBeacon,
  ScrollReveal,
} from './MotionPrimitives';

export function buildWhatsAppHref(whatsappNumber: string, text: string): string {
  const digits = whatsappNumber.replace(/\D/g, '') || '905321234567';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

interface ContactQuickBarProps {
  company: SiteBootstrapPayload['company'];
  badge: string;
  headline: string;
  whatsappText: string;
  serviceId?: string;
  onOpenQuote: (serviceId?: string) => void;
}

/**
 * Compact horizontal Liquid Glass contact strip placed between page sections so
 * visitors can call, message on WhatsApp, or open the quick quote form from anywhere.
 */
export const ContactQuickBar: React.FC<ContactQuickBarProps> = React.memo(
  ({ company, badge, headline, whatsappText, serviceId, onOpenQuote }) => {
    const waHref = buildWhatsAppHref(company.whatsappNumber, whatsappText);

    return (
      <div className="relative z-10 w-full bg-[#05080D] py-3 sm:py-4">
        <div className="mx-auto max-w-[1120px] px-3 sm:px-6 lg:px-8">
          <ScrollReveal
            y={12}
            duration={0.32}
            className="liquid-glass overflow-hidden rounded-xl lg:rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
          >
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.14em] uppercase text-[#F4C030]">
                <LiveBeacon colorClass="bg-[#A3E635]" />
                <span>{badge}</span>
              </p>
              <p className="mt-0.5 font-display text-[13px] sm:text-[15px] font-bold text-[#F8FAFC] leading-snug">
                {headline}
              </p>
            </div>

            <div className="grid grid-cols-3 sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                href={company.phoneHref}
                className="gold-btn inline-flex min-h-[34px] sm:min-h-[36px] items-center justify-center gap-1 rounded-full px-2.5 sm:px-3.5 py-1.5 text-[10.5px] sm:text-[11.5px] font-bold whitespace-nowrap tabular-nums"
              >
                <Phone className="h-3 w-3 stroke-[2.4] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Ara</span>
                <span className="hidden sm:inline">{company.phoneDisplay}</span>
              </motion.a>

              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass-wa inline-flex min-h-[34px] sm:min-h-[36px] items-center justify-center gap-1 rounded-full px-2.5 sm:px-3.5 py-1.5 text-[10.5px] sm:text-[11.5px] font-bold text-[#ECFDF5] whitespace-nowrap"
              >
                <MessageCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>WhatsApp</span>
              </motion.a>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onOpenQuote(serviceId)}
                className="liquid-glass-tile inline-flex min-h-[34px] sm:min-h-[36px] items-center justify-center gap-1 rounded-full px-2.5 sm:px-3.5 py-1.5 text-[10.5px] sm:text-[11.5px] font-semibold text-[#F8FAFC] hover:text-[#F4C030] whitespace-nowrap cursor-pointer"
              >
                <span>Teklif Al</span>
                <ArrowRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </motion.button>
            </div>
          </ScrollReveal>
        </div>
      </div>
    );
  }
);
ContactQuickBar.displayName = 'ContactQuickBar';

interface FloatingContactDockProps {
  company: SiteBootstrapPayload['company'];
  onOpenQuote: (serviceId?: string) => void;
}

/**
 * Custom Pistachio-Green (Fıstık Yeşili) Liquid Glass floating contact dock
 * with ultra-high readability across Hemen Ara, WhatsApp, and Teklif buttons.
 */
export const FloatingContactDock: React.FC<FloatingContactDockProps> = ({
  company,
  onOpenQuote,
}) => {
  const waHref = buildWhatsAppHref(
    company.whatsappNumber,
    'Merhaba, Güneş Sıhhi Tesisat web sitenizden yazıyorum. Hızlı bilgi ve servis desteği alabilir miyim?'
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, delay: 0.25, ease: EASE_ARCHITECTURAL }}
      aria-label="Hızlı iletişim çubuğu"
      className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:right-5 sm:bottom-5 z-40 flex justify-center sm:justify-end pointer-events-none"
    >
      <div className="liquid-glass-pistachio-dock pointer-events-auto inline-flex items-center gap-1.5 rounded-full p-1.5">
        <GlassShimmerSweep />

        <motion.a
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          href={company.phoneHref}
          className="pistachio-btn-call inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] sm:text-[12px] font-extrabold whitespace-nowrap tabular-nums"
        >
          <LiveBeacon colorClass="bg-[#1A2E05]" />
          <Phone className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />
          <span>Hemen Ara</span>
        </motion.a>

        <motion.a
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="pistachio-btn-wa inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] sm:text-[12px] font-bold whitespace-nowrap"
        >
          <MessageCircle className="h-3.5 w-3.5 stroke-[2.3]" aria-hidden="true" />
          <span>WhatsApp</span>
        </motion.a>

        <motion.button
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onOpenQuote()}
          className="pistachio-btn-quote inline-flex min-h-[36px] items-center gap-1 rounded-full px-3.5 py-1.5 text-[11.5px] sm:text-[12px] font-bold whitespace-nowrap cursor-pointer"
        >
          <span>Teklif</span>
          <ArrowRight className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
        </motion.button>
      </div>
    </motion.div>
  );
};
