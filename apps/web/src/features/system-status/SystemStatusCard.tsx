import { Database, GitBranch, RefreshCw, Server } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  Badge,
  type BadgeTone,
  Card,
  CardDescription,
  CardTitle,
  ErrorState,
  IconButton,
  Skeleton,
} from '../../components/ui';
import { useAsync } from '../../hooks/useAsync';
import { ApiError, healthApi, type ReadinessResponse } from '../../lib/api';

function StatusRow({
  icon,
  label,
  tone,
  value,
  detail,
}: {
  icon: ReactNode;
  label: string;
  tone: BadgeTone;
  value: string;
  detail?: string;
}) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="flex items-center gap-3 text-sm text-ink-200">
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-lg bg-ink-800 text-ink-300 [&_svg]:size-4"
        >
          {icon}
        </span>
        {label}
      </span>
      <span className="flex items-center gap-2">
        {detail && <span className="text-xs text-ink-400">{detail}</span>}
        <Badge tone={tone} dot>
          {value}
        </Badge>
      </span>
    </li>
  );
}

function migrationStatus(checks: ReadinessResponse['checks']): { tone: BadgeTone; value: string } {
  switch (checks.migrations.status) {
    case 'up':
      return { tone: 'success', value: 'Up to date' };
    case 'pending':
      return { tone: 'warning', value: `${checks.migrations.pending.length} pending` };
    default:
      return { tone: 'neutral', value: 'Unknown' };
  }
}

/** Live check of the API and its database, demonstrating the API client and async states. */
export function SystemStatusCard() {
  const state = useAsync(async (signal) => {
    const [live, ready] = await Promise.all([healthApi.live(signal), healthApi.ready(signal)]);
    return { live, ready };
  }, []);

  return (
    <Card as="section" aria-labelledby="system-status-title" aria-busy={state.status === 'loading'}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <CardTitle as="h2">
            <span id="system-status-title">System status</span>
          </CardTitle>
          <CardDescription>Live checks against the Phlexcity API.</CardDescription>
        </div>
        <IconButton
          label="Refresh status"
          size="sm"
          icon={<RefreshCw aria-hidden="true" className="size-4" />}
          onClick={state.reload}
          disabled={state.status === 'loading'}
        />
      </div>

      <div className="mt-4">
        {state.status === 'loading' && (
          <div className="flex flex-col gap-3 py-2">
            <span className="sr-only" role="status">
              Checking services
            </span>
            {[0, 1, 2].map((row) => (
              <Skeleton key={row} className="h-10 w-full" />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <ErrorState
            compact
            headingLevel="h3"
            title="API unreachable"
            message={
              state.error instanceof ApiError
                ? `${state.error.message}. Is the API running on port 3000?`
                : 'The status check failed unexpectedly.'
            }
            reference={state.error instanceof ApiError ? state.error.requestId : undefined}
            onRetry={state.reload}
          />
        )}

        {state.status === 'success' && (
          <ul className="divide-y divide-ink-800">
            <StatusRow icon={<Server />} label="API" tone="success" value="Online" />
            <StatusRow
              icon={<Database />}
              label="Database"
              tone={state.data.ready.checks.database.status === 'up' ? 'success' : 'danger'}
              value={state.data.ready.checks.database.status === 'up' ? 'Connected' : 'Unavailable'}
              detail={
                state.data.ready.checks.database.latencyMs !== undefined
                  ? `${state.data.ready.checks.database.latencyMs} ms`
                  : undefined
              }
            />
            <StatusRow
              icon={<GitBranch />}
              label="Migrations"
              {...migrationStatus(state.data.ready.checks)}
            />
          </ul>
        )}
      </div>
    </Card>
  );
}
