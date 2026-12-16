import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const REQUEST_ID_HEADER = 'x-request-id';
const REQUEST_ID_PATTERN = /^[\w.-]{1,128}$/;

export type RequestWithId = IncomingMessage & { id?: string };

/**
 * Gives every request an id before anything else runs (including body parsing),
 * so even malformed-request errors can be correlated. A well-formed incoming
 * X-Request-Id is reused; otherwise a UUID is generated. The id is echoed back.
 */
export function requestIdMiddleware(
  req: RequestWithId,
  res: ServerResponse,
  next: () => void,
): void {
  const incoming = req.headers[REQUEST_ID_HEADER];
  req.id =
    typeof incoming === 'string' && REQUEST_ID_PATTERN.test(incoming) ? incoming : randomUUID();
  res.setHeader(REQUEST_ID_HEADER, req.id);
  next();
}
