import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import type { ButtonPatternSpec, SystemSummary } from '../shared/types';
import { copyTextSafely } from '../lib/api';

interface ButtonSystemLabProps {
  buttons: ButtonPatternSpec[];
  summary: SystemSummary;
  onTestButton: (id: string) => Promise<void>;
  onToggleButton: (id: string) => Promise<void>;
  onDownloadBundle: () => void;
  onNotify: (msg: string) => void;
}

function LiveButtonDemo({
  spec,
  onTrigger,
  onDownloadBundle,
}: {
  spec: ButtonPatternSpec;
  onTrigger: () => Promise<void>;
  onDownloadBundle: () => void;
}) {
  const magneticRef = useRef<HTMLButtonElement>(null);
  const [holdPct, setHoldPct] = useState(0);
  const holdRafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  const [asyncState, setAsyncState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [segmentVal, setSegmentVal] = useState<'all' | 'active'>('all');
  const [destructiveStep, setDestructiveStep] = useState(false);
  const [copiedLocal, setCopiedLocal] = useState(false);
  const [stepperVal, setStepperVal] = useState(12);
  const [switchVal, setSwitchVal] = useState(true);
  const [profileActive, setProfileActive] = useState(true);

  useEffect(() => {
    return () => {
      if (holdRafRef.current !== null) {
        cancelAnimationFrame(holdRafRef.current);
      }
    };
  }, []);

  const startHold = () => {
    holdStartRef.current = performance.now();
    const tick = (now: number) => {
      const pct = Math.min(1, (now - holdStartRef.current) / 700);
      setHoldPct(pct);
      if (pct >= 1) {
        holdRafRef.current = null;
        setHoldPct(0);
        void onTrigger();
        return;
      }
      holdRafRef.current = requestAnimationFrame(tick);
    };
    holdRafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (holdRafRef.current !== null) {
      cancelAnimationFrame(holdRafRef.current);
      holdRafRef.current = null;
    }
    setHoldPct(0);
  };

  const handleMagneticMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !magneticRef.current) return;
    const rect = magneticRef.current.getBoundingClientRect();
    const dx = Math.max(-6, Math.min(6, (e.clientX - (rect.left + rect.width / 2)) * 0.16));
    const dy = Math.max(-6, Math.min(6, (e.clientY - (rect.top + rect.height / 2)) * 0.16));
    magneticRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const resetMagnetic = () => {
    if (magneticRef.current) {
      magneticRef.current.style.transform = 'translate3d(0px, 0px, 0)';
    }
  };

  const runAsyncDemo = async () => {
    if (asyncState === 'loading') return;
    setAsyncState('loading');
    await onTrigger();
    setAsyncState('done');
    setTimeout(() => setAsyncState('idle'), 1400);
  };

  const runCopyDemo = async () => {
    await copyTextSafely(spec.codeSnippet);
    setCopiedLocal(true);
    await onTrigger();
    setTimeout(() => setCopiedLocal(false), 1600);
  };

  switch (spec.variant) {
    case 'magnetic':
      return (
        <button
          ref={magneticRef}
          type="button"
          onPointerMove={handleMagneticMove}
          onPointerLeave={resetMagnetic}
          onClick={() => void onTrigger()}
          style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), background-color 150ms ease' }}
          className="px-5 py-2.5 min-h-[40px] bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium rounded-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          Manyetik Test Et
        </button>
      );

    case 'tactile-primary':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="tactile-press px-5 py-2.5 min-h-[40px] bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] text-white text-sm font-medium rounded-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          Onayla ve Aktifleştir
        </button>
      );

    case 'kinetic-roll':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="kinetic-roll-parent tactile-press px-5 py-2.5 min-h-[40px] bg-[#0F172A] text-white text-sm font-medium rounded-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          <span className="relative block h-5 overflow-hidden leading-5">
            <span className="block kinetic-roll-primary">Kataloğu Çalıştır</span>
            <span
              aria-hidden="true"
              className="block absolute inset-0 translate-y-[115%] kinetic-roll-secondary"
            >
              Kataloğu Çalıştır
            </span>
          </span>
        </button>
      );

    case 'curtain-sweep':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="curtain-fill tactile-press px-5 py-2.5 min-h-[40px] border border-slate-900 text-slate-900 text-sm font-medium rounded-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          Perde Dolgu Testi
        </button>
      );

    case 'hairline-editorial':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="hairline-sweep inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-slate-900 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-sm"
        >
          <span>Editoryal İncele</span>
          <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      );

    case 'hold-confirm':
      return (
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={cancelHold}
          onPointerLeave={cancelHold}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              void onTrigger();
            }
          }}
          className="relative overflow-hidden px-5 py-2.5 min-h-[40px] border border-[#B91C1C] text-[#B91C1C] bg-white text-sm font-medium rounded-lg whitespace-nowrap select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C] focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-[#B91C1C]/15 origin-left"
            style={{ transform: `scaleX(${holdPct})` }}
          />
          <span className="relative z-10">
            {holdPct > 0 ? 'Onaylanıyor...' : 'Basılı Tut (700ms)'}
          </span>
        </button>
      );

    case 'async-morph':
      return (
        <button
          type="button"
          disabled={asyncState === 'loading'}
          aria-busy={asyncState === 'loading'}
          onClick={() => void runAsyncDemo()}
          className="tactile-press min-w-[168px] inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium rounded-lg whitespace-nowrap disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          {asyncState === 'done' && (
            <Check className="w-4 h-4 text-emerald-400" strokeWidth={2} aria-hidden="true" />
          )}
          <span>
            {asyncState === 'loading'
              ? 'Kaydediliyor...'
              : asyncState === 'done'
                ? 'Kaydedildi'
                : 'Sunucuya Gönder'}
          </span>
        </button>
      );

    case 'command-kbd':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="tactile-press inline-flex items-center gap-3 px-4 py-2 min-h-[40px] bg-white border border-slate-300 hover:border-slate-400 text-sm font-medium text-slate-700 rounded-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          <span>Hızlı Komut</span>
          <kbd className="px-1.5 py-0.5 text-[11px] font-mono bg-slate-100 border border-slate-200 rounded text-slate-600">
            /
          </kbd>
        </button>
      );

    case 'split-action':
      return (
        <div className="inline-flex rounded-lg border border-slate-300 divide-x divide-slate-300 overflow-hidden bg-white">
          <button
            type="button"
            onClick={() => void onTrigger()}
            className="tactile-press px-4 py-2 min-h-[40px] text-sm font-medium text-slate-900 hover:bg-slate-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
          >
            Aktifleştir
          </button>
          <button
            type="button"
            aria-label="Ek aktivasyon seçeneklerini test et"
            onClick={() => void onTrigger()}
            className="tactile-press px-3 py-2 min-h-[40px] text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1D4ED8]"
          >
            <ChevronDown className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      );

    case 'segmented-toggle':
      return (
        <div
          role="group"
          aria-label="Örnek parçalı kontrol"
          className="inline-flex p-1 bg-slate-100 rounded-[10px] border border-slate-200"
        >
          <button
            type="button"
            aria-pressed={segmentVal === 'all'}
            onClick={() => {
              setSegmentVal('all');
              void onTrigger();
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors ${
              segmentVal === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Tümü (200)
          </button>
          <button
            type="button"
            aria-pressed={segmentVal === 'active'}
            onClick={() => {
              setSegmentVal('active');
              void onTrigger();
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-[6px] transition-colors ${
              segmentVal === 'active' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            Aktif
          </button>
        </div>
      );

    case 'destructive-guard':
      return destructiveStep ? (
        <div className="inline-flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDestructiveStep(false);
              void onTrigger();
            }}
            className="tactile-press px-3.5 py-2 min-h-[38px] bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-medium rounded-lg whitespace-nowrap"
          >
            Silmeyi Onayla
          </button>
          <button
            type="button"
            onClick={() => setDestructiveStep(false)}
            className="px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            Vazgeç
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setDestructiveStep(true)}
          className="tactile-press px-4 py-2 min-h-[40px] bg-white border border-red-200 text-[#B91C1C] hover:bg-red-50 text-sm font-medium rounded-lg whitespace-nowrap"
        >
          Kaydı Kaldır
        </button>
      );

    case 'architectural-frame':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="group relative tactile-press px-5 py-2.5 min-h-[40px] bg-white border border-slate-300 hover:border-slate-900 text-slate-900 text-sm font-medium rounded-[2px] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px w-2 h-2 border-t-2 border-l-2 border-transparent group-hover:border-[#1D4ED8] transition-colors" />
          <span aria-hidden="true" className="pointer-events-none absolute -top-px -right-px w-2 h-2 border-t-2 border-r-2 border-transparent group-hover:border-[#1D4ED8] transition-colors" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -left-px w-2 h-2 border-b-2 border-l-2 border-transparent group-hover:border-[#1D4ED8] transition-colors" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px w-2 h-2 border-b-2 border-r-2 border-transparent group-hover:border-[#1D4ED8] transition-colors" />
          <span>Mimari Onay</span>
        </button>
      );

    case 'copy-feedback':
      return (
        <button
          type="button"
          onClick={() => void runCopyDemo()}
          className="tactile-press min-w-[144px] inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-medium rounded-lg whitespace-nowrap"
        >
          {copiedLocal ? (
            <>
              <Check className="w-4 h-4 text-[#15803D]" strokeWidth={2} aria-hidden="true" />
              <span>Kopyalandı</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
              <span>Kodu Kopyala</span>
            </>
          )}
        </button>
      );

    case 'icon-affordance':
      return (
        <button
          type="button"
          aria-label="40px erişilebilir yenileme ikon butonu testi"
          onClick={() => void onTrigger()}
          className="tactile-press w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
        >
          <RefreshCw className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      );

    case 'stepper-precision':
      return (
        <div className="inline-flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
          <button
            type="button"
            aria-label="Değeri azalt"
            disabled={stepperVal <= 1}
            onClick={() => {
              setStepperVal((v) => Math.max(1, v - 1));
              void onTrigger();
            }}
            className="w-9 h-9 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 font-mono"
          >
            -
          </button>
          <span className="w-11 text-center font-mono text-sm font-medium text-slate-900 tabular-nums border-x border-slate-200 leading-9">
            {stepperVal}
          </span>
          <button
            type="button"
            aria-label="Değeri artır"
            disabled={stepperVal >= 200}
            onClick={() => {
              setStepperVal((v) => Math.min(200, v + 1));
              void onTrigger();
            }}
            className="w-9 h-9 inline-flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 font-mono"
          >
            +
          </button>
        </div>
      );

    case 'arrow-reveal':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="group tactile-press inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-white border border-slate-300 hover:border-slate-900 text-slate-900 text-sm font-medium rounded-lg whitespace-nowrap"
        >
          <span>SKILL.md Aç</span>
          <ArrowUpRight
            className="w-4 h-4 text-slate-500 group-hover:text-slate-900 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </button>
      );

    case 'outline-ink':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="tactile-press px-4 py-2 min-h-[40px] bg-white text-slate-900 border border-slate-300 hover:border-slate-500 hover:bg-slate-50 text-sm font-medium rounded-lg whitespace-nowrap"
        >
          Filtreyi Sıfırla
        </button>
      );

    case 'quiet-ghost':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="tactile-press px-3.5 py-2 min-h-[40px] text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg whitespace-nowrap"
        >
          Yardımcı Eylem
        </button>
      );

    case 'toggle-switch':
      return (
        <div className="inline-flex items-center gap-2.5">
          <span className={`text-xs font-medium ${switchVal ? 'text-[#15803D]' : 'text-slate-400'}`}>
            {switchVal ? 'Aktif' : 'Pasif'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={switchVal}
            aria-label="Mekanik anahtar demo testi"
            onClick={() => {
              setSwitchVal((v) => !v);
              void onTrigger();
            }}
            className={`relative inline-flex h-6 w-10 items-center rounded-full p-0.5 transition-colors duration-150 ${
              switchVal ? 'bg-[#1D4ED8]' : 'bg-slate-200'
            }`}
          >
            <span
              aria-hidden="true"
              className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                switchVal ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      );

    case 'drawer-trigger':
      return (
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => void onTrigger()}
          className="tactile-press inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-slate-100 hover:bg-slate-200/80 text-slate-900 text-sm font-medium rounded-lg whitespace-nowrap"
        >
          <SlidersHorizontal className="w-4 h-4 text-slate-600" strokeWidth={1.75} aria-hidden="true" />
          <span>Denetleyiciyi Aç</span>
        </button>
      );

    case 'filter-chip-btn':
      return (
        <button
          type="button"
          aria-pressed={profileActive}
          onClick={() => {
            setProfileActive((v) => !v);
            void onTrigger();
          }}
          className={`tactile-press px-3.5 py-2 min-h-[40px] rounded-lg border text-sm font-medium whitespace-nowrap transition-colors ${
            profileActive
              ? 'border-[#1D4ED8] bg-[#1D4ED8]/[0.07] text-[#1D4ED8]'
              : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
          }`}
        >
          Çekirdek 60 Profili
        </button>
      );

    case 'download-progress':
      return (
        <button
          type="button"
          onClick={() => {
            void onTrigger();
            onDownloadBundle();
          }}
          className="tactile-press inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium rounded-lg whitespace-nowrap"
        >
          <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Paketi İndir (.md)</span>
        </button>
      );

    case 'floating-dock-btn':
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="tactile-press inline-flex items-center gap-2 px-4 py-2 min-h-[40px] bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-medium rounded-lg shadow-md whitespace-nowrap"
        >
          <span>200 Skili Senkronla</span>
        </button>
      );

    case 'focus-ring-wcag':
    default:
      return (
        <button
          type="button"
          onClick={() => void onTrigger()}
          className="tactile-press px-4 py-2 min-h-[40px] bg-white border border-slate-300 text-slate-900 text-sm font-medium rounded-lg whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
        >
          Klavye Odak Testi
        </button>
      );
  }
}

export function ButtonSystemLab({
  buttons,
  summary,
  onTestButton,
  onToggleButton,
  onDownloadBundle,
  onNotify,
}: ButtonSystemLabProps) {
  const [expandedCodeId, setExpandedCodeId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopySnippet = async (spec: ButtonPatternSpec) => {
    const ok = await copyTextSafely(spec.codeSnippet);
    if (ok) {
      setCopiedId(spec.id);
      onNotify(`${spec.code} (${spec.name}) kodu kopyalandı.`);
      setTimeout(() => setCopiedId(null), 1600);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            Buton ve Mikro-Etkileşim Laboratuvarı
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-slate-900">
            24 Awwwards ve Dokunsal Buton Mimarisi
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl leading-relaxed">
            Aşağıdaki her buton canlı ve çalışır durumdadır. Her tıklama gerçek sunucu uç noktasına (POST /api/buttons/:id/test) işlenir, test sayacı diske kaydedilir ve üretim kodu tek tıkla kopyalanabilir.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 tabular-nums shrink-0">
          <span>
            Aktif Mimariler:{' '}
            <strong className="text-slate-900 font-semibold">
              {summary.activeButtons}/{summary.totalButtons}
            </strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Toplam Canlı Test:{' '}
            <strong className="text-slate-900 font-semibold">
              {summary.totalButtonTests}
            </strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        {buttons.map((spec) => {
          const codeOpen = expandedCodeId === spec.id;
          return (
            <article
              key={spec.id}
              className="bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-medium text-slate-700 tabular-nums">
                        {spec.code}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{spec.category}</span>
                    </div>
                    <h2 className="mt-1 font-display text-base font-semibold text-slate-900">
                      {spec.name}
                    </h2>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={spec.active}
                    aria-label={`${spec.name} buton mimarisini ${spec.active ? 'pasifleştir' : 'aktifleştir'}`}
                    onClick={() => void onToggleButton(spec.id)}
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                      spec.active ? 'bg-[#1D4ED8]' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                        spec.active ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Live Interactive Stage */}
                <div className="mt-4 min-h-[84px] px-4 py-5 bg-[#F8F9FA] border border-slate-200/80 rounded-lg flex items-center justify-center">
                  <LiveButtonDemo
                    spec={spec}
                    onTrigger={() => onTestButton(spec.id)}
                    onDownloadBundle={onDownloadBundle}
                  />
                </div>

                <p className="mt-3.5 text-xs text-slate-600 leading-relaxed">
                  {spec.principle}
                </p>
                <p className="mt-1.5 font-mono text-[11px] text-slate-500">
                  {spec.timingSpec}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                {codeOpen && (
                  <pre className="font-mono text-[11px] leading-relaxed bg-[#0F172A] text-[#F1F5F9] p-3 rounded-lg overflow-x-auto">
                    <code>{spec.codeSnippet}</code>
                  </pre>
                )}

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500 tabular-nums">
                    {spec.invocations} test
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCodeId(codeOpen ? null : spec.id)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                    >
                      <Code2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>{codeOpen ? 'Kodu Gizle' : 'Kodu Gör'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleCopySnippet(spec)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 hover:border-slate-300 bg-white rounded-md"
                    >
                      {copiedId === spec.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={2} aria-hidden="true" />
                          <span>Kopyalandı</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Kopyala</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
