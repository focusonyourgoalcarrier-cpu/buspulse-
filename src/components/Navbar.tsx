import { Bus, Calculator, FileText, Radio } from 'lucide-react';

export type AppView = 'live' | 'simulator' | 'docs';

interface NavbarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
}

const NAV_ITEMS: {
  id: AppView;
  label: string;
  mobileLabel: string;
  icon: typeof Radio;
}[] = [
  {
    id: 'live',
    label: 'Live Stop ETA',
    mobileLabel: 'Live ETA',
    icon: Radio,
  },
  {
    id: 'simulator',
    label: 'Algorithm & Trace Simulator',
    mobileLabel: 'Simulator',
    icon: Calculator,
  },
  {
    id: 'docs',
    label: 'Project & Limitations',
    mobileLabel: 'Project',
    icon: FileText,
  },
];

export function Navbar({ activeView, onChangeView }: NavbarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F4C5C] text-white shadow-sm">
              <Bus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900">
                  BusPulse
                </h1>
                <span className="inline-flex shrink-0 items-center rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                  Prototype
                </span>
              </div>
              <p className="truncate text-xs text-slate-500">
                Jain University FET · Campus Bus ETA (25ESCS01)
              </p>
            </div>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeView(item.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0F4C5C] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-semibold transition-colors ${
                  isActive ? 'text-[#0F4C5C]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-[#0F4C5C]/12 text-[#0F4C5C]' : ''
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
