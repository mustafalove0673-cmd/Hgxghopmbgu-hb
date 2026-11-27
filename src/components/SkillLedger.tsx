import { useEffect, useMemo, useRef } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import type {
  SkillCategoryId,
  SkillDefinition,
  SystemSummary,
} from '../shared/types';

interface SkillLedgerProps {
  skills: SkillDefinition[];
  summary: SystemSummary;
  selectedCategory: SkillCategoryId | 'all';
  onSelectCategory: (cat: SkillCategoryId | 'all') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  statusFilter: 'all' | 'active' | 'inactive';
  onStatusFilterChange: (s: 'all' | 'active' | 'inactive') => void;
  impactFilter: string;
  onImpactFilterChange: (impact: string) => void;
  selectedSlug: string | null;
  onInspectSkill: (slug: string) => void;
  onToggleSkill: (slug: string) => void;
  togglingSlugs: Set<string>;
  onBulkToggle: (category: SkillCategoryId | 'all', active: boolean) => void;
  bulkBusy: boolean;
}

export function SkillLedger({
  skills,
  summary,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  impactFilter,
  onImpactFilterChange,
  selectedSlug,
  onInspectSkill,
  onToggleSkill,
  togglingSlugs,
  onBulkToggle,
  bulkBusy,
}: SkillLedgerProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      if (e.key === '/' && !inInput) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const categoryNameById = useMemo(() => {
    const map = new Map<SkillCategoryId, string>();
    for (const c of summary.categories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [summary.categories]);

  const activeCategoryMeta = useMemo(
    () => summary.categories.find((c) => c.id === selectedCategory) ?? null,
    [summary.categories, selectedCategory],
  );

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return skills.filter((s) => {
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (statusFilter === 'active' && !s.active) return false;
      if (statusFilter === 'inactive' && s.active) return false;
      if (impactFilter !== 'all' && s.impact !== impactFilter) return false;
      if (q.length > 0) {
        const hay = `${s.code} ${s.name} ${s.englishName} ${s.slug} ${s.summary} ${s.lineage}`.toLocaleLowerCase('tr-TR');
        return hay.includes(q);
      }
      return true;
    });
  }, [skills, selectedCategory, statusFilter, impactFilter, searchQuery]);

  const hasFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'all' ||
    impactFilter !== 'all' ||
    selectedCategory !== 'all';

  const resetAllFilters = () => {
    onSearchChange('');
    onStatusFilterChange('all');
    onImpactFilterChange('all');
    onSelectCategory('all');
  };

  return (
    <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Masthead */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#1D4ED8] mb-1">
            {activeCategoryMeta
              ? `${String(activeCategoryMeta.order).padStart(2, '0')} · ${activeCategoryMeta.englishName}`
              : 'Kanon Skill Kayıt Defteri'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-slate-900">
            {activeCategoryMeta
              ? activeCategoryMeta.name
              : '200 Web Tasarım, Anti-Slop ve Awwwards Skill Sistemi'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl leading-relaxed">
            {activeCategoryMeta
              ? activeCategoryMeta.description
              : 'Her skill sunucu diskinde gerçek bir SKILL.md dosyası olarak kuruludur; tek tıkla açıp kapatabilir, içeriğini düzenleyebilir ve canlı üretim paketi olarak dışa aktarabilirsiniz.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={bulkBusy}
            onClick={() => onBulkToggle(selectedCategory, true)}
            className="tactile-press px-3.5 py-2 min-h-[38px] text-xs font-medium bg-white text-slate-900 border border-slate-300 hover:border-slate-400 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            {selectedCategory === 'all' ? '200 Skili Aktifleştir' : 'Kategoriyi Aktifleştir'}
          </button>
          <button
            type="button"
            disabled={bulkBusy}
            onClick={() => onBulkToggle(selectedCategory, false)}
            className="tactile-press px-3.5 py-2 min-h-[38px] text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg whitespace-nowrap shrink-0 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            Pasifleştir
          </button>
        </div>
      </div>

      {/* 4-column hairline KPI strip */}
      <section
        aria-label="Sistem özet göstergeleri"
        className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden"
      >
        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Aktif Skill</p>
          <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              {summary.activeSkills}
            </span>
            <span className="font-mono text-xs text-slate-400">
              / {summary.totalSkills}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {summary.activeSkills === summary.totalSkills
              ? 'Tüm skiller aktif'
              : `${summary.totalSkills - summary.activeSkills} skill pasif`}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Diskte SKILL.md</p>
          <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              {summary.diskSyncedFiles}
            </span>
            <span className="font-mono text-xs text-slate-400">dosya</span>
          </div>
          <p className="mt-1 text-xs text-[#15803D] font-medium">
            Gerçek dosya sistemi senkron
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Buton Sistemi</p>
          <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              {summary.activeButtons}
            </span>
            <span className="font-mono text-xs text-slate-400">
              / {summary.totalButtons}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {summary.totalButtonTests} canlı test kaydı
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Kapsam Dağılımı</p>
          <div className="mt-1.5 flex items-baseline gap-1.5 tabular-nums">
            <span className="font-display text-2xl sm:text-3xl font-semibold text-slate-900">
              {summary.categories.length}
            </span>
            <span className="font-mono text-xs text-slate-400">kategori</span>
          </div>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {summary.customSkills > 0
              ? `200 çekirdek · ${summary.customSkills} özel`
              : '10 alan · 20’şer skill'}
          </p>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
          {/* Mobile category select */}
          <div className="lg:hidden">
            <label htmlFor="mobile-category-select" className="sr-only">
              Kategori seçin
            </label>
            <select
              id="mobile-category-select"
              value={selectedCategory}
              onChange={(e) =>
                onSelectCategory(e.target.value as SkillCategoryId | 'all')
              }
              className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="all">
                Tüm Skiller ({summary.activeSkills}/{summary.totalSkills})
              </option>
              {summary.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {String(c.order).padStart(2, '0')}. {c.name} ({c.active}/{c.total})
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 max-w-md">
            <label htmlFor="skill-search-input" className="sr-only">
              Skill ara
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="skill-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) {
                  onSearchChange('');
                }
              }}
              placeholder="Kod, isim veya kural ara (ör. AS-01, Lenis, İsviçre)..."
              className="w-full h-10 pl-9 pr-14 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Aramayı temizle"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            ) : (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono border border-slate-200 rounded bg-slate-50 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                /
              </kbd>
            )}
          </div>

          <div
            role="group"
            aria-label="Aktivasyon durumu filtresi"
            className="inline-flex p-1 bg-slate-100 rounded-[10px] border border-slate-200/80 self-start"
          >
            {(
              [
                { id: 'all', label: 'Tümü' },
                { id: 'active', label: 'Aktif' },
                { id: 'inactive', label: 'Pasif' },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStatusFilterChange(opt.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[6px] whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div>
            <label htmlFor="impact-filter-select" className="sr-only">
              Etki seviyesi filtresi
            </label>
            <select
              id="impact-filter-select"
              value={impactFilter}
              onChange={(e) => onImpactFilterChange(e.target.value)}
              className="h-10 px-3 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
            >
              <option value="all">Tüm Etkiler</option>
              <option value="Kritik">Kritik</option>
              <option value="Yüksek">Yüksek</option>
              <option value="Standart">Standart</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
          {filteredSkills.length} / {skills.length} skill gösteriliyor
        </p>
      </div>

      {/* Editorial Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        {filteredSkills.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">
              Eşleşen skill bulunamadı
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {searchQuery
                ? `“${searchQuery}” araması ve mevcut filtrelerle eşleşen kayıt yok.`
                : 'Seçili durum veya etki filtresinde kayıt bulunmuyor.'}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="tactile-press mt-4 px-4 py-2 text-sm font-medium bg-white text-slate-900 border border-slate-300 hover:border-slate-400 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                Filtreleri Temizle
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70">
                  <th
                    scope="col"
                    className="py-3 pl-4 pr-3 text-xs font-medium text-slate-500 w-20"
                  >
                    Kod
                  </th>
                  <th
                    scope="col"
                    className="py-3 px-3 text-xs font-medium text-slate-500"
                  >
                    Skill ve Kapsam
                  </th>
                  <th
                    scope="col"
                    className="hidden md:table-cell py-3 px-3 text-xs font-medium text-slate-500 w-52"
                  >
                    Kategori
                  </th>
                  <th
                    scope="col"
                    className="hidden xl:table-cell py-3 px-3 text-xs font-medium text-slate-500 w-28"
                  >
                    Etki
                  </th>
                  <th
                    scope="col"
                    className="py-3 pl-3 pr-4 text-right text-xs font-medium text-slate-500 w-36"
                  >
                    Durum
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSkills.map((skill) => {
                  const isSelected = selectedSlug === skill.slug;
                  const isBusy = togglingSlugs.has(skill.slug);
                  const categoryLabel =
                    categoryNameById.get(skill.category) ?? skill.category;

                  return (
                    <tr
                      key={skill.slug}
                      className={`group transition-colors duration-150 ${
                        isSelected
                          ? 'bg-[#1D4ED8]/[0.05]'
                          : 'hover:bg-slate-50/90'
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-3 align-top">
                        <span className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                          {skill.code}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 align-top max-w-xl">
                        <button
                          type="button"
                          onClick={() => onInspectSkill(skill.slug)}
                          aria-label={`${skill.name} SKILL.md detayını incele`}
                          className="text-left group/btn focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-sm w-full"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-sm font-semibold text-slate-900 group-hover/btn:text-[#1D4ED8] transition-colors truncate">
                              {skill.name}
                            </span>
                            <ArrowUpRight
                              className="w-3.5 h-3.5 text-slate-400 group-hover/btn:text-[#1D4ED8] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform duration-150 shrink-0"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 line-clamp-1">
                            {skill.summary}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                            <span className="font-mono truncate">{skill.slug}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{skill.lineage}</span>
                            {skill.isCustom && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#1D4ED8] font-medium">
                                  Özel Kurulum
                                </span>
                              </>
                            )}
                          </div>
                        </button>
                      </td>

                      <td className="hidden md:table-cell py-3.5 px-3 align-top">
                        <span className="text-xs text-slate-600">
                          {categoryLabel}
                        </span>
                      </td>

                      <td className="hidden xl:table-cell py-3.5 px-3 align-top">
                        <span
                          className={`text-xs font-medium ${
                            skill.impact === 'Kritik'
                              ? 'text-slate-900'
                              : skill.impact === 'Yüksek'
                                ? 'text-slate-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {skill.impact}
                        </span>
                      </td>

                      <td className="py-3.5 pl-3 pr-4 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-2.5">
                          <span
                            className={`text-xs font-medium tabular-nums ${
                              skill.active
                                ? 'text-[#15803D]'
                                : 'text-slate-400'
                            }`}
                          >
                            {skill.active ? 'Aktif' : 'Pasif'}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={skill.active}
                            aria-label={`${skill.name} skilini ${skill.active ? 'pasifleştir' : 'aktifleştir'}`}
                            disabled={isBusy}
                            onClick={() => onToggleSkill(skill.slug)}
                            className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 disabled:opacity-50 ${
                              skill.active ? 'bg-[#1D4ED8]' : 'bg-slate-200'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                                skill.active ? 'translate-x-4' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
