import { useEffect, useState } from 'react';
import { Check, Copy, Download, RefreshCw } from 'lucide-react';
import type { SystemSummary } from '../shared/types';
import { copyTextSafely, fetchActiveBundle } from '../lib/api';

interface SetupReportViewProps {
  summary: SystemSummary;
  onActivateAll: () => Promise<void>;
  onOpenCategory: (catId: SystemSummary['categories'][number]['id']) => void;
  onNotify: (msg: string) => void;
}

export function SetupReportView({
  summary,
  onActivateAll,
  onOpenCategory,
  onNotify,
}: SetupReportViewProps) {
  const [bundle, setBundle] = useState<{
    markdown: string;
    activeSkillsCount: number;
    totalSkillsCount: number;
    activeButtonsCount: number;
    byteLength: number;
  } | null>(null);
  const [loadingBundle, setLoadingBundle] = useState(true);
  const [bundleError, setBundleError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadBundle = async () => {
    setLoadingBundle(true);
    setBundleError(null);
    try {
      const data = await fetchActiveBundle();
      setBundle(data);
    } catch (err) {
      setBundleError(
        err instanceof Error ? err.message : 'Aktif paket yüklenemedi.',
      );
    } finally {
      setLoadingBundle(false);
    }
  };

  useEffect(() => {
    void loadBundle();
  }, [summary.activeSkills, summary.activeButtons, summary.totalSkills]);

  const handleCopyBundle = async () => {
    if (!bundle) return;
    const ok = await copyTextSafely(bundle.markdown);
    if (ok) {
      setCopied(true);
      onNotify(
        `${bundle.activeSkillsCount} aktif skill içeren tam anayasa panoya kopyalandı.`,
      );
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadBundle = () => {
    if (!bundle) return;
    const blob = new Blob([bundle.markdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ACTIVE_SKILLS_BUNDLE.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify(
      `ACTIVE_SKILLS_BUNDLE.md (${(bundle.byteLength / 1024).toFixed(1)} KB) indirildi.`,
    );
  };

  return (
    <div className="max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            Gerçek Dosya Sistemi ve Aktivasyon Raporu
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-slate-900">
            Kurulum, Doğrulama ve Canlı Paket Raporu
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl leading-relaxed">
            Tüm 200 skill (20 Tasarım, 20 Anti-AI-Slop, 20 Awwwards ve 140 uzmanlık skili) ile 24 buton mimarisinin sunucu diski doğrulama özeti ve canlı dışa aktarım paketi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {summary.activeSkills < summary.totalSkills && (
            <button
              type="button"
              onClick={() => void onActivateAll()}
              className="tactile-press px-4 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 hover:border-slate-400 text-slate-900 rounded-lg whitespace-nowrap"
            >
              Tümünü Aktifleştir ({summary.totalSkills})
            </button>
          )}
          <button
            type="button"
            disabled={!bundle}
            onClick={handleCopyBundle}
            className="tactile-press min-w-[146px] inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium bg-white border border-slate-300 hover:border-slate-400 text-slate-900 rounded-lg disabled:opacity-50 whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#15803D]" strokeWidth={2} aria-hidden="true" />
                <span>Paketi Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Paketi Kopyala</span>
              </>
            )}
          </button>
          <button
            type="button"
            disabled={!bundle}
            onClick={handleDownloadBundle}
            className="tactile-press inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs font-medium bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-lg disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>ACTIVE_SKILLS_BUNDLE.md İndir</span>
          </button>
        </div>
      </div>

      {/* Category Verification Matrix */}
      <section aria-label="10 kategori kurulum dökümü" className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            01. Kategori Bazlı Kurulum ve Disk Doğrulaması
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {summary.diskSyncedFiles}/{summary.totalSkills} SKILL.md diskte doğrulandı
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th scope="col" className="py-3 pl-5 pr-3 text-xs font-medium text-slate-500 w-14">
                  No
                </th>
                <th scope="col" className="py-3 px-3 text-xs font-medium text-slate-500">
                  Kategori
                </th>
                <th scope="col" className="py-3 px-3 text-xs font-medium text-slate-500 text-right w-32">
                  Aktif / Toplam
                </th>
                <th scope="col" className="py-3 px-3 text-xs font-medium text-slate-500 text-right w-32">
                  Disk SKILL.md
                </th>
                <th scope="col" className="py-3 pl-3 pr-5 text-xs font-medium text-slate-500 text-right w-36">
                  İncele
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summary.categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-400 tabular-nums">
                    {String(cat.order).padStart(2, '0')}
                  </td>
                  <td className="py-3 px-3">
                    <p className="text-sm font-semibold text-slate-900">
                      {cat.name}
                    </p>
                    <p className="text-xs text-slate-500">{cat.englishName}</p>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs tabular-nums">
                    <span
                      className={
                        cat.active === cat.total
                          ? 'text-[#15803D] font-semibold'
                          : 'text-slate-700 font-medium'
                      }
                    >
                      {cat.active} / {cat.total}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-xs text-slate-700 tabular-nums">
                    {cat.diskSynced} dosya
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenCategory(cat.id)}
                      className="text-xs font-medium text-[#1D4ED8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-sm"
                    >
                      Skilleri Aç
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Compiled Bundle Preview */}
      <section aria-label="Canlı aktif skill paketi önizlemesi" className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              02. Derlenen Canlı Üretim Paketi (ACTIVE_SKILLS_BUNDLE.md)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
              {bundle
                ? `${bundle.activeSkillsCount} aktif SKILL.md + ${bundle.activeButtonsCount} aktif buton mimarisi · ${(bundle.byteLength / 1024).toFixed(1)} KB`
                : 'Diskteki aktif SKILL.md dosyalarından derleniyor...'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadBundle()}
            className="tactile-press inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-300 hover:border-slate-400 rounded-lg bg-white"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Yeniden Derle</span>
          </button>
        </div>

        <div className="p-5">
          {loadingBundle ? (
            <div className="h-64 bg-slate-100 rounded-lg" />
          ) : bundleError ? (
            <p role="alert" className="text-sm text-[#B91C1C]">
              {bundleError}
            </p>
          ) : bundle ? (
            <pre className="max-h-[420px] overflow-auto overscroll-contain font-mono text-xs leading-relaxed bg-[#0F172A] text-[#F1F5F9] p-5 rounded-lg">
              <code>{bundle.markdown.slice(0, 14000)}{bundle.markdown.length > 14000 ? '\n\n... (Tam içerik kopyala veya .md indir ile eksiksiz alınır)' : ''}</code>
            </pre>
          ) : null}
        </div>
      </section>
    </div>
  );
}
