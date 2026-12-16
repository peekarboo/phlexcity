import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap select-none ' +
  'transition-[background-color,box-shadow,color,transform,border-color] duration-150 ' +
  'active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-brand-600 to-flare-500 text-white shadow-glow hover:from-brand-500 hover:to-flare-400',
  secondary:
    'border border-ink-600 bg-ink-800/80 text-ink-100 hover:border-ink-500 hover:bg-ink-700',
  ghost: 'text-ink-200 hover:bg-ink-800 hover:text-white',
  danger: 'bg-danger-500 text-white hover:bg-danger-400',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
};

/** Square sizes for icon-only buttons. */
const iconSizes: Record<ButtonSize, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-12',
};

/** Classes for anything that should look like a button (e.g. router links). */
export function buttonClasses(
  options: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    fullWidth?: boolean;
    /** Square, padding-free sizing for a single icon. */
    iconOnly?: boolean;
    className?: string;
  } = {},
): string {
  const { variant = 'primary', size = 'md', fullWidth, iconOnly, className } = options;
  return cn(
    base,
    variants[variant],
    iconOnly ? iconSizes[size] : sizes[size],
    fullWidth && 'w-full',
    className,
  );
}
