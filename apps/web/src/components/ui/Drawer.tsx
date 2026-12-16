import { type ReactNode, useEffect, useRef } from 'react';
import { cn } from '../../lib/cn';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the drawer. */
  label: string;
  children: ReactNode;
  className?: string;
}

/** Off-canvas panel from the left, built on the native <dialog> element like Modal. */
export function Drawer({ open, onClose, label, children, className }: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => {
        if (open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={cn(
        'm-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-ink-700 bg-ink-900 p-0 text-ink-100 open:animate-slide-in',
        className,
      )}
    >
      {children}
    </dialog>
  );
}
