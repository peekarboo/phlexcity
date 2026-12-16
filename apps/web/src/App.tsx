import { useEffect, useState } from 'react';
import { fetchHealth } from './api.ts';

type ApiStatus = 'pending' | 'ok' | 'error';

export default function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('pending');

  // Confirms frontend-to-backend connectivity without adding visible UI.
  // The result is exposed as data-api-status for tooling and smoke tests.
  useEffect(() => {
    const controller = new AbortController();
    fetchHealth(controller.signal)
      .then(() => setApiStatus('ok'))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.warn('Phlexcity API unreachable', error);
          setApiStatus('error');
        }
      });
    return () => controller.abort();
  }, []);

  return (
    <main
      data-api-status={apiStatus}
      className="flex min-h-screen items-center justify-center bg-gray-950 text-white"
    >
      <h1 className="text-5xl font-bold tracking-tight">Phlexcity</h1>
    </main>
  );
}
