import { useState } from 'react';
import { cn } from '../../lib/cn';
import { initialsFor } from '../../lib/initials';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'away' | 'offline';

const sizes: Record<AvatarSize, string> = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
};

const gradients = [
  'from-brand-500 to-flare-500',
  'from-glow-400 to-brand-600',
  'from-flare-400 to-warning-400',
  'from-success-400 to-glow-400',
  'from-brand-400 to-glow-400',
];

const statusStyles: Record<AvatarStatus, string> = {
  online: 'bg-success-400',
  away: 'bg-warning-400',
  offline: 'bg-ink-500',
};

function gradientFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return gradients[hash % gradients.length] ?? gradients[0]!;
}

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}

/** Shows a picture when one loads, otherwise initials on a name-derived gradient. */
export function Avatar({ name, src, size = 'md', status, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const label = status ? `${name} (${status})` : name;

  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {showImage ? (
        <img
          src={src}
          alt={label}
          onError={() => setFailed(true)}
          className={cn('rounded-full object-cover ring-2 ring-ink-800', sizes[size])}
        />
      ) : (
        <span
          role="img"
          aria-label={label}
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-gradient-to-br font-display font-semibold text-white ring-2 ring-ink-800',
            gradientFor(name),
            sizes[size],
          )}
        >
          <span aria-hidden="true">{initialsFor(name)}</span>
        </span>
      )}
      {status && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-ink-900',
            statusStyles[status],
          )}
        />
      )}
    </span>
  );
}
