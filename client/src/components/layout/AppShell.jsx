import {
  BarChart3,
  Database,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { WarmupBanner } from '@/components/common/WarmupBanner';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { id: 'copilot', label: 'Query Studio', icon: Terminal },
  { id: 'benchmarks', label: 'Schema & Benchmarks', icon: BarChart3 },
];

export function AppShell({
  activeView = 'copilot',
  onSelectView,
  selectedDb = 'olist_demo',
  health = null,
  children,
}) {
  const isOnline = health?.status === 'ok';

  return (
    <div className="relative flex min-h-screen flex-col bg-canvas text-ink">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-80 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(6,182,212,0.14),transparent)]"
      />

      <header className="sticky top-0 z-40 border-b border-slate-800 bg-navy/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-teal-500 text-slate-950 shadow-[0_0_18px_-3px_rgba(6,182,212,0.65)]">
              <Database className="h-4.5 w-4.5 stroke-[2.25]" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-ink">
                  SQLPilot
                </span>
                <span className="hidden rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300 sm:inline-block">
                  IDE
                </span>
              </div>
              <p className="text-[11px] font-medium text-ink-muted">
                Multi-Agent SQL Workbench
              </p>
            </div>
          </div>

          <nav
            aria-label="Primary navigation"
            className="order-3 flex w-full items-center justify-center rounded-lg border border-slate-800 bg-surface/90 p-1 md:order-2 md:w-auto"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView?.(item.id)}
                  className={cn(
                    'flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition md:flex-initial sm:text-sm',
                    isActive
                      ? 'bg-elevated text-cyan-300 shadow-[inset_0_0_0_1px_rgba(6,182,212,0.35)]'
                      : 'text-ink-muted hover:text-ink',
                  )}
                >
                  <Icon
                    className={cn(
                      'h-3.5 w-3.5 shrink-0',
                      isActive ? 'text-accent' : 'text-slate-400',
                    )}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="order-2 flex flex-wrap items-center gap-2 md:order-3">
            <div className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-surface/90 px-2.5 py-1 text-xs">
              <Database className="h-3.5 w-3.5 text-accent" />
              <span className="font-mono font-semibold text-ink">{selectedDb}</span>
            </div>

            <div className="hidden items-center gap-1.5 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300 xl:flex">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>PRAGMA query_only=ON · LIMIT 500</span>
            </div>

            <div
              className={cn(
                'flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium',
                isOnline
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300',
              )}
            >
              <span className="relative flex h-2 w-2">
                {isOnline ? (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                ) : null}
                <span
                  className={cn(
                    'relative inline-flex h-2 w-2 rounded-full',
                    isOnline ? 'bg-emerald-400' : 'bg-rose-400',
                  )}
                />
              </span>
              <span className="font-mono text-[11px]">
                {isOnline ? `${health.indexed_tables} tables` : 'API Offline'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <WarmupBanner />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
