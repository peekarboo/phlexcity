import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode, type ValidationIssue } from './api-error';

/**
 * Throw this (or a subclass) from feature code to control the `code` and
 * `details` of the error response. Plain Nest HttpExceptions also work and get
 * a code derived from their status.
 */
export class AppException extends HttpException {
  constructor(
    status: HttpStatus,
    readonly code: ErrorCode | string,
    message: string,
    readonly details?: ValidationIssue[],
  ) {
    super(message, status);
  }
}

export class RequestValidationException extends AppException {
  constructor(details: ValidationIssue[]) {
    super(HttpStatus.BAD_REQUEST, ErrorCode.ValidationFailed, 'Request validation failed', details);
  }
}
