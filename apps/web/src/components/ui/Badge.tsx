import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

const tones: Record<BadgeTone, string> = {
  neutral: 'border-ink-600 bg-ink-800 text-ink-200',
  brand: 'border-brand-500/40 bg-brand-500/15 text-brand-200',
  success: 'border-success-400/30 bg-success-400/10 text-success-400',
  warning: 'border-warning-400/30 bg-warning-400/10 text-warning-400',
  danger: 'border-danger-400/30 bg-danger-400/10 text-danger-400',
};

const dots: Record<BadgeTone, string> = {
  neutral: 'bg-ink-300',
  brand: 'bg-brand-300',
  success: 'bg-success-400',
  warning: 'bg-warning-400',
  danger: 'bg-danger-400',
};

export function Badge({
  tone = 'neutral',
  dot = false,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className={cn('size-1.5 rounded-full', dots[tone])} />}
      {children}
    </span>
  );
}
