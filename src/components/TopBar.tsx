import { Plus } from 'lucide-react';

export type AppWorkspaceView = 'skills' | 'buttons' | 'report';

interface TopBarProps {
  activeView: AppWorkspaceView;
  onSelectView: (view: AppWorkspaceView) => void;
  onOpenCreateSkill: () => void;
}

const NAV_ITEMS: Array<{ id: AppWorkspaceView; label: string }> = [
  { id: 'skills', label: 'Skill Sistemi' },
  { id: 'buttons', label: 'Buton Sistemi' },
  { id: 'report', label: 'Kurulum Raporu' },
];

export function TopBar({
  activeView,
  onSelectView,
  onOpenCreateSkill,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="h-14 max-w-[1600px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        <button
          type="button"
          onClick={() => onSelectView('skills')}
          className="font-display text-lg font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded-sm"
        >
          Kanon Skill OS
        </button>

        <nav
          aria-label="Ana çalışma alanları"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isCurrent = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onSelectView(item.id)}
                className={`relative h-14 inline-flex items-center text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-inset ${
                  isCurrent
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>{item.label}</span>
                {isCurrent && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#1D4ED8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCreateSkill}
            className="tactile-press inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 min-h-[38px] text-xs sm:text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] active:bg-[#1E3A8A] rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Yeni Skill Kur</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobil çalışma alanları"
        className="md:hidden grid grid-cols-3 border-t border-slate-100 px-2"
      >
        {NAV_ITEMS.map((item) => {
          const isCurrent = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => onSelectView(item.id)}
              className={`relative h-9 inline-flex items-center justify-center text-xs font-medium whitespace-nowrap transition-colors ${
                isCurrent ? 'text-[#1D4ED8] font-semibold' : 'text-slate-500'
              }`}
            >
              <span>{item.label}</span>
              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-0 h-[2px] bg-[#1D4ED8]"
                />
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
