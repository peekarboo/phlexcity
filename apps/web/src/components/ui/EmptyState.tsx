import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  headingLevel: Heading = 'h2',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-dashed border-ink-600 bg-ink-900/40 px-6 py-14 text-center',
        className,
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="mb-5 flex size-14 items-center justify-center rounded-2xl border border-brand-500/30 bg-brand-500/10 text-brand-300 [&_svg]:size-7"
        >
          {icon}
        </div>
      )}
      <Heading className="text-xl font-semibold">{title}</Heading>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-300">{description}</p>
      )}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
