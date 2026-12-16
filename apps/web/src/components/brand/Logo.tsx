import { useId } from 'react';
import { cn } from '../../lib/cn';

/** Phlexcity mark: an isometric city block lit in brand colours. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn('size-9', className)}>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3aed" />
          <stop offset="1" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#67e8f9" />
          <stop offset="1" stopColor="#22d3ee" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${id}-bg)`} />
      <path d="M20 8 31 14.2 20 20.4 9 14.2Z" fill="#fff" fillOpacity="0.95" />
      <path d="M9 14.2 20 20.4V32L9 25.8Z" fill="#fff" fillOpacity="0.55" />
      <path d="M31 14.2 20 20.4V32l11-6.2Z" fill={`url(#${id}-side)`} />
      <path d="M20 13.2l4.4 2.5L20 18.2l-4.4-2.5Z" fill="#7c3aed" fillOpacity="0.75" />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      {showWordmark && (
        <span className="font-display text-xl font-bold tracking-tight text-white">
          Phlex<span className="text-gradient">city</span>
        </span>
      )}
    </span>
  );
}
