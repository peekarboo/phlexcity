import { LoaderCircle } from 'lucide-react';
import { cn } from '../../lib/cn';

const spinnerSizes = { sm: 'size-4', md: 'size-6', lg: 'size-10' } as const;

export function Spinner({
  label = 'Loading',
  size = 'md',
  decorative = false,
  className,
}: {
  label?: string;
  size?: keyof typeof spinnerSizes;
  /** Hide from assistive tech when a parent already announces the busy state. */
  decorative?: boolean;
  className?: string;
}) {
  const icon = (
    <LoaderCircle
      aria-hidden="true"
      className={cn('animate-spin text-brand-300', spinnerSizes[size], className)}
    />
  );
  if (decorative) return icon;
  return (
    <span role="status" className="inline-flex items-center">
      {icon}
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Placeholder block for content that is loading. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-ink-800', className)} />
  );
}

export function LoadingState({
  label = 'Loading',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-3 py-12 text-ink-300',
        className,
      )}
    >
      <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-brand-300" />
      <p className="text-sm">{label}</p>
    </div>
  );
}
