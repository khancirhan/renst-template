/**
 * The one error you throw for "this request should fail with this status and
 * this message" — `throw AppError.notFound('Item not found')`, `http-errors`
 * style. Deliberately has **no `@nestjs/*` import**: this is meant to be
 * throwable from plain business logic that doesn't (and shouldn't) know it's
 * running inside Nest, the portable mirror of the client's `ApiError`
 * (`packages/api-client/src/lib/error.ts`). `AllExceptionsFilter` is the only
 * place that knows what to do with one.
 */
export class AppError extends Error {
    readonly status: number;
    readonly fieldErrors?: Record<string, string>;

    constructor(status: number, message: string, fieldErrors?: Record<string, string>) {
        super(message);
        this.name = 'AppError';
        this.status = status;
        this.fieldErrors = fieldErrors;
    }

    static badRequest(message: string, fieldErrors?: Record<string, string>): AppError {
        return new AppError(400, message, fieldErrors);
    }

    static unauthorized(message = 'Unauthorized'): AppError {
        return new AppError(401, message);
    }

    static forbidden(message = 'Forbidden'): AppError {
        return new AppError(403, message);
    }

    static notFound(message = 'Not found'): AppError {
        return new AppError(404, message);
    }

    static conflict(message: string): AppError {
        return new AppError(409, message);
    }

    static unprocessable(message: string, fieldErrors?: Record<string, string>): AppError {
        return new AppError(422, message, fieldErrors);
    }
}
