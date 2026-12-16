import { HttpResponse } from 'msw';
import type { z } from 'zod';

/**
 * The wire error shape: a real HTTP status plus `{ code, message, fieldErrors? }`, `code` mirroring the status.
 * The same as `AllExceptionsFilter` in the API, so every error branch is exercised against the real contract.
 */
export function httpError(status: number, message: string, fieldErrors?: Record<string, string>) {
    return HttpResponse.json({ code: status, message, ...(fieldErrors && { fieldErrors }) }, { status });
}

/** A failed zod parse as the API's 422. First issue per field wins: a form shows one message per input. */
export function toHttpError(error: z.ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) {
        const path = issue.path.join('.');
        if (path && !(path in fieldErrors)) fieldErrors[path] = issue.message;
    }
    return httpError(422, 'Validation failed', fieldErrors);
}
