import React, { useId } from 'react';
import type { ServiceItem } from '../../shared/siteTypes';

/**
 * No-op placeholder retained for component API compatibility; crystal-clear
 * iOS 26 Liquid Glass optics are rendered directly via CSS ::before & ::after.
 */
export function WaterDropletSheen(_props: {
  variant?: 'corner' | 'wide';
  className?: string;
}) {
  return null;
}

export function GunesLogo({ compact = false }: { compact?: boolean }) {
  const uid = useId();
  const goldId = `gunesLogoGold-${uid}`;
  const aquaId = `gunesLogoAqua-${uid}`;

  return (
    <span className="inline-flex items-center gap-2 select-none">
      <svg
        viewBox="0 0 64 52"
        className={compact ? 'w-8 h-7 shrink-0' : 'w-10 h-8 shrink-0'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF099" />
            <stop offset="48%" stopColor="#F8C317" />
            <stop offset="100%" stopColor="#D69200" />
          </linearGradient>
          <linearGradient id={aquaId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="52%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
        </defs>
        {/* Sun rays fanning above */}
        <g stroke={`url(#${goldId})`} strokeWidth="2.3" strokeLinecap="round">
          <line x1="32" y1="3.5" x2="32" y2="9.5" />
          <line x1="21" y1="6" x2="24" y2="11.5" />
          <line x1="43" y1="6" x2="40" y2="11.5" />
          <line x1="12" y1="13" x2="17" y2="16.5" />
          <line x1="52" y1="13" x2="47" y2="16.5" />
          <line x1="7" y1="22" x2="13" y2="24" />
          <line x1="57" y1="22" x2="51" y2="24" />
        </g>
        {/* Rising sun semicircle */}
        <path
          d="M17.5 29 A14.5 14.5 0 0 1 46.5 29 Z"
          fill={`url(#${goldId})`}
          opacity="0.96"
        />
        {/* Architectural roof */}
        <path
          d="M9 31 L32 15 L55 31 L50.8 31 L32 18.2 L13.2 31 Z"
          fill="#070B12"
          stroke={`url(#${goldId})`}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* House frame */}
        <path
          d="M16.5 30 V45 H47.5 V30"
          fill="#070B12"
          stroke={`url(#${goldId})`}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Pure crystal water droplet emblem inside house */}
        <path
          d="M32 24.5 C32 24.5 25.8 32 25.8 36.2 C25.8 39.7 28.6 42.3 32 42.3 C35.4 42.3 38.2 39.7 38.2 36.2 C38.2 32 32 24.5 32 24.5 Z"
          fill={`url(#${aquaId})`}
        />
        <path
          d="M29.4 36.8 C29.6 38.5 30.8 39.6 32.3 39.8"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.9"
        />
        {/* Flowing water-gold horizon line */}
        <path
          d="M6 47.5 Q32 43.8 58 47.5"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none tracking-tight">
        <span
          className={`font-display font-extrabold text-white uppercase tracking-[0.04em] ${
            compact ? 'text-[14px]' : 'text-[16.5px]'
          }`}
        >
          GÜNEŞ
        </span>
        <span
          className={`font-display font-bold text-[#F4C030] uppercase tracking-[0.14em] mt-0.5 ${
            compact ? 'text-[9.5px]' : 'text-[10.5px]'
          }`}
        >
          TESİSAT
        </span>
      </span>
    </span>
  );
}

export function ServiceIcon({
  iconKey,
  className = 'w-6 h-6',
}: {
  iconKey: ServiceItem['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'canal':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M5 13.5H20.5C24.4 13.5 27.5 16.6 27.5 20.5V29.5"
            stroke="#F4C030"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M5 20.5H17.5C19.2 20.5 20.5 21.8 20.5 23.5V29.5"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="4" y="10" width="4" height="14" rx="1.5" fill="#F4C030" />
          <rect x="17" y="27.5" width="14" height="4" rx="1.5" fill="#F4C030" />
          <path
            d="M11 17H16.5M14.5 15L17 17L14.5 19"
            stroke="#BAE6FD"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'drain':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="11.5" stroke="#F4C030" strokeWidth="2.2" />
          <path
            d="M18 10.5C21.8 10.5 24.5 13 24.5 16.5C24.5 20 21.6 22.2 18.2 22.2C15.4 22.2 13.6 20.4 13.6 18.1C13.6 16.2 15.1 14.8 17 14.8C18.6 14.8 19.8 15.9 19.8 17.3"
            stroke="#38BDF8"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="18" cy="18" r="2" fill="#FDE047" />
        </svg>
      );
    case 'leak':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="11.5" stroke="#F4C030" strokeWidth="2" strokeDasharray="4 3" />
          <path
            d="M18 9.5C18 9.5 12.2 16 12.2 20.4C12.2 23.6 14.8 26.2 18 26.2C21.2 26.2 23.8 23.6 23.8 20.4C23.8 16 18 9.5 18 9.5Z"
            fill="#38BDF8"
          />
          <path
            d="M18 4.5V7.5M18 28.5V31.5M4.5 18H7.5M28.5 18H31.5"
            stroke="#F4C030"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'irrigation':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M18 28.5V16.5"
            stroke="#F4C030"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect x="13" y="27" width="10" height="3.2" rx="1.6" fill="#F4C030" />
          <path
            d="M18 16C14.5 11.5 9.8 10.8 6.5 13.5"
            stroke="#38BDF8"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M18 16C21.5 11.5 26.2 10.8 29.5 13.5"
            stroke="#38BDF8"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M18 15.5C16.2 10 13.4 7.5 10.8 7"
            stroke="#FDE047"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeDasharray="2 2.5"
          />
          <path
            d="M18 15.5C19.8 10 22.6 7.5 25.2 7"
            stroke="#FDE047"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeDasharray="2 2.5"
          />
        </svg>
      );
    case 'camera':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="10.5" stroke="#F4C030" strokeWidth="2.2" />
          <circle cx="18" cy="18" r="5.2" stroke="#38BDF8" strokeWidth="2.2" />
          <circle cx="18" cy="18" r="2" fill="#FDE047" />
          <path
            d="M11 8.5L13 11.5M25 8.5L23 11.5M18 5V8"
            stroke="#F4C030"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M18 4.8C18 4.8 9 15.2 9 22C9 27.1 13 31.2 18 31.2C23 31.2 27 27.1 27 22C27 15.2 18 4.8 18 4.8Z"
            fill="#38BDF8"
          />
          <path
            d="M18 11.5C18 11.5 13 17.5 13 21.8C13 24.7 15.2 27 18 27C20.8 27 23 24.7 23 21.8C23 17.5 18 11.5 18 11.5Z"
            fill="#F4C030"
            fillOpacity="0.85"
          />
          <path
            d="M15 23.2C15.8 24.7 17.4 25.3 19 24.8"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'gas':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M18.6 4.2C18.6 4.2 26.8 11.4 26.8 19.6C26.8 25.5 22.9 30.8 18 31.5C13.1 30.8 9.2 25.5 9.2 19.6C9.2 15.8 11.4 12.1 13.6 9.8C13.3 12.6 14.7 14.4 16.2 14.6C15.2 10.6 16.4 6.8 18.6 4.2Z"
            fill="#F4C030"
          />
        </svg>
      );
    case 'radiator':
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <rect x="8" y="5.5" width="20" height="16.5" rx="3" stroke="#F4C030" strokeWidth="2.2" />
          <circle cx="15" cy="13.5" r="2.7" stroke="#38BDF8" strokeWidth="1.9" />
          <path d="M21 11.2H24M21 15.2H24" stroke="#FDE047" strokeWidth="1.9" strokeLinecap="round" />
          <path
            d="M12.5 22V29.5M18 22V29.5M23.5 22V29.5"
            stroke="#F4C030"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path d="M9.5 26.5H26.5" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'underfloor':
    case 'solar':
    case 'bath':
    default:
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path
            d="M27.4 8.6C25.3 6.5 22.1 6.3 19.7 7.9L22.6 10.8L20.5 12.9L17.6 10C16 12.4 16.2 15.6 18.3 17.7L9.4 26.6C8.1 27.9 8.1 30 9.4 31.3C10.7 32.6 12.8 32.6 14.1 31.3L23 22.4C25.1 24.2 28.2 24.3 30.5 22.4C31.9 21.2 32.4 19.3 32 17.6L29.1 20.5L27 18.4L29.9 15.5C30.4 13.1 29.6 10.6 27.4 8.6Z"
            fill="#F4C030"
          />
        </svg>
      );
  }
}

export function GoldWaveRibbon({
  variant = 'left-to-right',
  className = '',
}: {
  variant?: 'left-to-right' | 'right-to-left' | 'horizon';
  className?: string;
}) {
  const uid = useId();
  const strokeId = `goldRibbonStroke-${uid}`;
  const flip = variant === 'right-to-left';

  return (
    <div
      className={`pointer-events-none relative w-full overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className={`w-full h-8 md:h-12 block ${flip ? '-scale-x-100' : ''}`}
      >
        <defs>
          <linearGradient id={strokeId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#F4C030" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M0,48 C280,14 540,66 840,34 C1090,8 1280,44 1440,26"
          fill="none"
          stroke={`url(#${strokeId})`}
          strokeWidth="2.4"
        />
      </svg>
    </div>
  );
}

export function FooterSkylineSvg() {
  const uid = useId();
  const skylineId = `skylineGold-${uid}`;

  return (
    <div className="pointer-events-none w-full overflow-hidden select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 78"
        preserveAspectRatio="xMidYMax slice"
        className="w-full h-8 md:h-12 block"
      >
        <defs>
          <linearGradient id={skylineId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
            <stop offset="25%" stopColor="#F4C030" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#FDE68A" stopOpacity="0.68" />
            <stop offset="75%" stopColor="#F4C030" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M0,76 L0,48 L18,48 L18,30 L34,20 L50,30 L50,52 L68,52 L68,26 L94,26 L94,54 L112,54 L112,38 L132,26 L152,38 L152,56 L176,56 L176,18 L210,18 L210,58 L234,58 L234,34 L256,22 L278,34 L278,60 L306,60 L306,42 L344,42 L344,62 L382,62 L382,46 L422,46 L422,64 L478,64 L478,52 L536,52 L536,66 L610,66 L610,56 L678,56 L678,68 L762,68 L762,56 L828,56 L828,66 L902,66 L902,50 L962,50 L962,62 L1018,62 L1018,42 L1056,42 L1056,58 L1088,58 L1088,30 L1116,16 L1144,30 L1144,56 L1168,56 L1168,22 L1204,22 L1204,54 L1228,54 L1228,36 L1248,24 L1268,36 L1268,52 L1292,52 L1292,28 L1326,28 L1326,50 L1352,50 L1352,32 L1374,18 L1396,32 L1396,48 L1422,48 L1422,34 L1440,34 L1440,76"
          fill="none"
          stroke={`url(#${skylineId})`}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <line x1="0" y1="76.5" x2="1440" y2="76.5" stroke="#F4C030" strokeOpacity="0.35" strokeWidth="1" />
      </svg>
    </div>
  );
}
