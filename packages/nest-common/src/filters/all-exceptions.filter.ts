import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error';

/** The wire error body; `toApiError` in `@repo/api-client` reads the same shape. */
type ErrorBody = { code: number; message: string; fieldErrors?: Record<string, string> };

/**
 * The one place an exception becomes the wire envelope — a real HTTP status
 * plus `{ code, message, fieldErrors? }`, `code` mirroring the status.
 * Every route's rejection passes
 * through here: a thrown `AppError`, a `ZodValidationPipe` failure, a thrown
 * `HttpException` (`NotFoundException`, Nest's own unmatched-route 404, …), or
 * an unhandled error — so the client's `toApiError` never sees a shape it
 * doesn't expect.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: unknown, host: ArgumentsHost): void {
        const response = host.switchToHttp().getResponse<Response>();
        const body = this.toErrorBody(exception);
        response.status(body.code).json(body);
    }

    private toErrorBody(exception: unknown): ErrorBody {
        if (exception instanceof AppError) {
            return { code: exception.status, message: exception.message, fieldErrors: exception.fieldErrors };
        }

        if (exception instanceof ZodError) {
            return {
                code: HttpStatus.UNPROCESSABLE_ENTITY,
                message: 'Validation failed',
                fieldErrors: this.toFieldErrors(exception),
            };
        }

        if (exception instanceof HttpException) {
            return { code: exception.getStatus(), message: this.toMessage(exception) };
        }

        // body-parser (malformed JSON, oversized body) throws plain errors that carry a 4xx status.
        const status = (exception as { status?: unknown } | null)?.status;
        if (typeof status === 'number' && status >= 400 && status < 500) {
            return { code: status, message: status === 413 ? 'Request body is too large.' : 'Malformed request.' };
        }

        this.logger.error(exception instanceof Error ? exception.stack : exception);
        return { code: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Internal server error' };
    }

    private toMessage(exception: HttpException): string {
        const body = exception.getResponse();
        if (typeof body === 'string') return body;

        const message = (body as { message?: string | string[] }).message;
        if (Array.isArray(message)) return message.join(', ');
        return message ?? exception.message;
    }

    /** `{ path: message }` from a `ZodError`'s issues — first issue per field wins, since a form shows one message per input. */
    private toFieldErrors(error: ZodError): Record<string, string> {
        const fieldErrors: Record<string, string> = {};
        for (const issue of error.issues) {
            const path = issue.path.join('.');
            if (path && !(path in fieldErrors)) fieldErrors[path] = issue.message;
        }
        return fieldErrors;
    }
}
