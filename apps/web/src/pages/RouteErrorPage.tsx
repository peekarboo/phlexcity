import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ErrorState, buttonClasses } from '../components/ui';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/** Rendered by the router when a page throws while rendering or loading. */
export function RouteErrorPage() {
  const error = useRouteError();
  useDocumentTitle('Error');
  if (import.meta.env.DEV) console.error(error);

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'An unexpected error stopped this page from loading.';

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 px-4 py-16">
      <h1 className="sr-only">Error</h1>
      <ErrorState
        title="This page hit a snag"
        message={message}
        onRetry={() => window.location.reload()}
        retryLabel="Reload page"
      />
      <Link to="/" className={buttonClasses({ variant: 'ghost', className: 'self-center' })}>
        Back to Home
      </Link>
    </div>
  );
}
