import { cn } from '@/lib/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-accent text-slate-950 shadow-[0_0_20px_-4px_rgba(6,182,212,0.55)] hover:bg-cyan-400 active:bg-accent-strong',
  secondary:
    'border border-slate-700/90 bg-elevated/90 text-ink shadow-2xs hover:border-cyan-500/50 hover:bg-elevated hover:text-cyan-300',
  subtle:
    'border border-slate-800 bg-navy/80 text-ink-muted hover:border-slate-700 hover:bg-elevated/70 hover:text-ink',
  danger:
    'border border-rose-500/35 bg-rose-500/10 text-rose-300 hover:border-rose-500/60 hover:bg-rose-500/20',
  ghost: 'text-ink-muted hover:bg-elevated hover:text-ink',
};

const SIZE_CLASSES = {
  xs: 'rounded-md px-2.5 py-1 text-xs',
  sm: 'rounded-lg px-3.5 py-1.5 text-sm',
  md: 'rounded-lg px-4 py-2 text-sm',
  lg: 'rounded-lg px-4 py-2.5 text-base',
  icon: 'h-9 w-9 rounded-lg p-0',
};

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-1.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
