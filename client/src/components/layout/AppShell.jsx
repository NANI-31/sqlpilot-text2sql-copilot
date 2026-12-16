import {
  Activity,
  BarChart3,
  Database,
  Menu,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { WarmupBanner } from '@/components/common/WarmupBanner';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { id: 'copilot', label: 'BI Analyst Copilot', icon: Terminal },
  { id: 'benchmarks', label: 'Schema & Benchmarks', icon: BarChart3 },
];

export function AppShell({
  activeView = 'copilot',
  onSelectView,
  selectedDb = 'olist_demo',
  health = null,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isOnline = health?.status === 'ok';

  const handleSelect = (viewId) => {
    setMobileMenuOpen(false);
    if (onSelectView) {
      onSelectView(viewId);
    }
  };

  const renderSidebarBody = () => (
    <>
      <div className="flex h-14 items-center gap-2.5 border-b border-white/10 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-white shadow-sm">
          <Database className="h-4 w-4" />
        </div>
        <div>
          <span className="text-base font-bold tracking-tight text-white">SQLPilot</span>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-300">
            Text-to-SQL AI
          </p>
        </div>
      </div>

      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-6">
          <div>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Workspace
            </p>
            <div className="mt-2 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-2.5 rounded-r-lg border-l-2 px-3 py-2 text-left text-sm font-medium transition',
                      isActive
                        ? 'border-blue-400 bg-navy-light text-white'
                        : 'border-transparent text-slate-300 hover:bg-navy-light/60 hover:text-white',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-blue-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Sandbox Policy
            </p>
            <div className="mt-2 space-y-2 px-3 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>PRAGMA query_only=ON</span>
              </div>
              <div className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                <span>SELECT / WITH · LIMIT 500</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-navy-light/80 px-2.5 py-2 text-xs text-slate-200">
          <Database className="h-3.5 w-3.5 shrink-0 text-blue-400" />
          <span className="truncate font-mono font-medium">{selectedDb}</span>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                isOnline ? 'bg-emerald-400' : 'bg-rose-400',
              )}
            />
            <span className="font-medium text-slate-200">
              {isOnline ? 'FastAPI Online' : 'API Offline'}
            </span>
          </div>
          {isOnline ? (
            <span className="font-mono text-[11px] text-blue-300">
              {health.indexed_tables} tables
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  return (
    <div className="h-screen overflow-hidden bg-canvas text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-navy text-white lg:flex">
        {renderSidebarBody()}
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
          />
          <aside className="fixed inset-y-0 left-0 flex w-64 flex-col bg-navy text-white shadow-2xl">
            {renderSidebarBody()}
          </aside>
        </div>
      ) : null}

      <button
        type="button"
        aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        onClick={() => setMobileMenuOpen((prev) => !prev)}
        className="fixed bottom-5 right-5 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-navy text-white shadow-lg transition hover:bg-navy-light lg:hidden"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <div className="flex h-full flex-col overflow-hidden lg:pl-60">
        <WarmupBanner />

        <div className="custom-scrollbar stable-scrollbar flex-1 overflow-y-auto overflow-x-hidden">
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
