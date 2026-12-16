import { RefreshCw, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  /** Shown small, e.g. a request id to quote when reporting the problem. */
  reference?: string;
  compact?: boolean;
  headingLevel?: 'h2' | 'h3';
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
  reference,
  compact = false,
  headingLevel: Heading = 'h2',
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-card border border-danger-400/30 bg-danger-500/5 text-center',
        compact ? 'px-4 py-6' : 'px-6 py-14',
        className,
      )}
    >
      <TriangleAlert
        aria-hidden="true"
        className={cn('text-danger-400', compact ? 'mb-2 size-6' : 'mb-4 size-9')}
      />
      <Heading className={cn('font-semibold', compact ? 'text-base' : 'text-xl')}>{title}</Heading>
      {message && <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-300">{message}</p>}
      {reference && <p className="mt-2 font-mono text-xs text-ink-400">Reference: {reference}</p>}
      {onRetry && (
        <Button
          variant="secondary"
          size={compact ? 'sm' : 'md'}
          className="mt-5"
          onClick={onRetry}
          leadingIcon={<RefreshCw aria-hidden="true" className="size-4" />}
        >
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
