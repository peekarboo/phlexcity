import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'aside';
  /** Adds hover/focus affordances for cards that contain a primary link. */
  interactive?: boolean;
  padding?: 'none' | 'md' | 'lg';
}

export function Card({
  as: Element = 'div',
  interactive = false,
  padding = 'md',
  className,
  ...rest
}: CardProps) {
  return (
    <Element
      className={cn(
        'relative rounded-card border border-ink-700/80 bg-ink-900/80 shadow-card backdrop-blur',
        padding === 'md' && 'p-5 sm:p-6',
        padding === 'lg' && 'p-6 sm:p-8',
        interactive &&
          'transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-glow focus-within:border-brand-500/60',
        className,
      )}
      {...rest}
    />
  );
}

export function CardTitle({
  as: Heading = 'h3',
  className,
  children,
}: {
  as?: 'h2' | 'h3' | 'h4';
  className?: string;
  children: ReactNode;
}) {
  return (
    <Heading className={cn('text-lg font-semibold text-white', className)}>{children}</Heading>
  );
}

export function CardDescription({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <p className={cn('mt-1 text-sm leading-relaxed text-ink-300', className)}>{children}</p>;
}
