import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { Request } from 'express';
import { type ApiErrorResponse, ErrorCode, errorCodeForStatus } from '../errors/api-error';
import { AppException } from '../errors/app.exception';

/** Turns every thrown error into an ApiErrorResponse. Internal details never leak to clients. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request & { id?: string | number }>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const body: ApiErrorResponse = {
      statusCode: status,
      code: errorCodeForStatus(status),
      error: reasonPhrase(status),
      message: 'An unexpected error occurred',
      path: httpAdapter.getRequestUrl(request) as string,
      timestamp: new Date().toISOString(),
      requestId: request.id === undefined ? undefined : String(request.id),
    };

    if (exception instanceof AppException) {
      body.code = exception.code;
      body.message = exception.message;
      if (exception.details) body.details = exception.details;
    } else if (exception instanceof HttpException && status < 500) {
      body.message = messageFrom(exception);
    }

    if (status >= 500) {
      this.logger.error(
        { err: exception, requestId: body.requestId, path: body.path },
        exception instanceof Error ? exception.message : 'Non-error thrown',
      );
    }

    httpAdapter.reply(ctx.getResponse(), body, status);
  }
}

function messageFrom(exception: HttpException): string {
  const response = exception.getResponse();
  if (typeof response === 'string') return response;
  const message = (response as { message?: unknown }).message;
  if (Array.isArray(message)) return message.join('; ');
  return typeof message === 'string' ? message : exception.message;
}

function reasonPhrase(status: number): string {
  const name = HttpStatus[status];
  if (!name) return status >= 500 ? 'Internal Server Error' : 'Error';
  return name
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export { ErrorCode };
