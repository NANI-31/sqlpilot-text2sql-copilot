import { cn } from '@/lib/cn';

const BADGE_VARIANTS = {
  default: 'border-slate-700/80 bg-elevated text-slate-300',
  accent: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  danger: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export function Badge({ variant = 'default', className = '', children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.default,
        className,
      )}
    >
      {children}
    </span>
  );
}
