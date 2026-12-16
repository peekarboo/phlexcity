/** Machine-readable error codes. Clients should branch on `code`, not on `message`. */
export const ErrorCode = {
  BadRequest: 'BAD_REQUEST',
  ValidationFailed: 'VALIDATION_FAILED',
  Unauthorized: 'UNAUTHORIZED',
  Forbidden: 'FORBIDDEN',
  NotFound: 'NOT_FOUND',
  MethodNotAllowed: 'METHOD_NOT_ALLOWED',
  Conflict: 'CONFLICT',
  PayloadTooLarge: 'PAYLOAD_TOO_LARGE',
  UnprocessableEntity: 'UNPROCESSABLE_ENTITY',
  TooManyRequests: 'TOO_MANY_REQUESTS',
  ServiceUnavailable: 'SERVICE_UNAVAILABLE',
  InternalError: 'INTERNAL_ERROR',
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ValidationIssue {
  /** Dot path of the offending field, e.g. "address.postcode" or "items.0.name". */
  field: string;
  messages: string[];
}

/** The body of every error response the API sends. */
export interface ApiErrorResponse {
  statusCode: number;
  code: ErrorCode | string;
  error: string;
  message: string;
  details?: ValidationIssue[];
  path: string;
  timestamp: string;
  requestId?: string;
}

const CODES_BY_STATUS: Record<number, ErrorCode> = {
  400: ErrorCode.BadRequest,
  401: ErrorCode.Unauthorized,
  403: ErrorCode.Forbidden,
  404: ErrorCode.NotFound,
  405: ErrorCode.MethodNotAllowed,
  409: ErrorCode.Conflict,
  413: ErrorCode.PayloadTooLarge,
  422: ErrorCode.UnprocessableEntity,
  429: ErrorCode.TooManyRequests,
  503: ErrorCode.ServiceUnavailable,
};

export function errorCodeForStatus(status: number): ErrorCode {
  return (
    CODES_BY_STATUS[status] ?? (status >= 500 ? ErrorCode.InternalError : ErrorCode.BadRequest)
  );
}
