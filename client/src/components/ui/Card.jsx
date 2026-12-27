import { cn } from '@/lib/cn';

export function Card({ className = '', children, ...props }) {
  return (
    <section
      className={cn(
        'rounded-xl border border-slate-800/90 bg-surface p-5 shadow-[0_8px_30px_rgba(0,0,0,0.28)] sm:p-6',
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardTitle({ className = '', children }) {
  return (
    <h2 className={cn('font-display text-base font-semibold tracking-tight text-ink', className)}>
      {children}
    </h2>
  );
}

export function CardDescription({ className = '', children }) {
  return <p className={cn('mt-1 text-sm text-ink-muted', className)}>{children}</p>;
}
