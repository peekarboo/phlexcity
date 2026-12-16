import { type InputHTMLAttributes, type ReactNode, type Ref, useId } from 'react';
import { cn } from '../../lib/cn';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  /** Always required for accessibility; use hideLabel to keep it visually hidden. */
  label: string;
  hideLabel?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  leadingIcon?: ReactNode;
  id?: string;
  ref?: Ref<HTMLInputElement>;
}

export function Input({
  label,
  hideLabel = false,
  hint,
  error,
  leadingIcon,
  id,
  className,
  required,
  ...rest
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label
        htmlFor={inputId}
        className={cn('text-sm font-medium text-ink-200', hideLabel && 'sr-only')}
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-flare-400">
            *
          </span>
        )}
      </label>
      <div className="relative">
        {leadingIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-400"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={[errorId, hintId].filter(Boolean).join(' ') || undefined}
          className={cn(
            'h-11 w-full rounded-xl border bg-ink-850 px-3.5 text-sm text-ink-50 placeholder:text-ink-400',
            'transition-colors focus:border-brand-400 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-400/50',
            'disabled:cursor-not-allowed disabled:opacity-60',
            error ? 'border-danger-400' : 'border-ink-600 hover:border-ink-500',
            leadingIcon ? 'pl-10' : undefined,
          )}
          {...rest}
        />
      </div>
      {error && (
        <p id={errorId} className="text-sm text-danger-400">
          {error}
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-sm text-ink-400">
          {hint}
        </p>
      )}
    </div>
  );
}
