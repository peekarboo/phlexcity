import type { ReactNode } from 'react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export interface PageProps {
  title: string;
  eyebrow?: string;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

/** Standard page frame: sets the document title and renders the page heading (the only h1). */
export function Page({ title, eyebrow, description, actions, children }: PageProps) {
  useDocumentTitle(title);
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-brand-300 uppercase">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-ink-300">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 gap-3">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
