import type { SkillCategoryId, SystemSummary } from '../shared/types';

interface CategorySidebarProps {
  summary: SystemSummary;
  selectedCategory: SkillCategoryId | 'all';
  onSelectCategory: (cat: SkillCategoryId | 'all') => void;
  onApplyPreset: (presetId: string) => void;
  busyPresetId: string | null;
}

export function CategorySidebar({
  summary,
  selectedCategory,
  onSelectCategory,
  onApplyPreset,
  busyPresetId,
}: CategorySidebarProps) {
  return (
    <aside
      aria-label="Skill kategorileri ve profiller"
      className="hidden lg:flex lg:flex-col w-[284px] shrink-0 border-r border-slate-200 bg-white sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto overscroll-contain"
    >
      <div className="p-4 border-b border-slate-100">
        <p className="px-2.5 pb-2 text-xs font-medium text-slate-500">
          Skill Kategorileri
        </p>

        <div className="space-y-0.5">
          <button
            type="button"
            aria-current={selectedCategory === 'all' ? 'true' : undefined}
            onClick={() => onSelectCategory('all')}
            className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
              selectedCategory === 'all'
                ? 'bg-[#1D4ED8]/[0.07] text-[#1D4ED8] font-semibold'
                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-medium'
            }`}
          >
            <span className="truncate">Tüm Skiller</span>
            <span className="font-mono text-xs tabular-nums shrink-0">
              {summary.activeSkills}/{summary.totalSkills}
            </span>
          </button>

          {summary.categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const ratio = cat.total > 0 ? cat.active / cat.total : 0;

            return (
              <button
                key={cat.id}
                type="button"
                aria-current={isSelected ? 'true' : undefined}
                onClick={() => onSelectCategory(cat.id)}
                className={`w-full text-left px-2.5 py-2 rounded-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                  isSelected
                    ? 'bg-[#1D4ED8]/[0.07] text-[#1D4ED8]'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                      {String(cat.order).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[13px] truncate ${
                        isSelected ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {cat.name}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-slate-500 shrink-0">
                    {cat.active}/{cat.total}
                  </span>
                </div>

                <div className="mt-1.5 h-[1.5px] w-full bg-slate-100 overflow-hidden rounded-full">
                  <div
                    className={`h-full origin-left transition-transform duration-200 ${
                      isSelected ? 'bg-[#1D4ED8]' : 'bg-slate-300'
                    }`}
                    style={{ transform: `scaleX(${ratio})` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4">
        <p className="px-2.5 pb-2 text-xs font-medium text-slate-500">
          Aktivasyon Profilleri
        </p>
        <div className="space-y-1.5">
          {summary.presets.map((preset) => {
            const isBusy = busyPresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                disabled={busyPresetId !== null}
                onClick={() => onApplyPreset(preset.id)}
                className="tactile-press w-full text-left px-3 py-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {preset.name}
                  </span>
                  {isBusy && (
                    <span className="text-[11px] text-[#1D4ED8] shrink-0">
                      Uygulanıyor
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] leading-snug text-slate-500 line-clamp-2">
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
