import { AxiosError } from 'axios';

/**
 * The single client error shape. Everything the transport
 * rejects with — an HTTP error body, a network failure, a thrown non-Error — is
 * normalised into one of these by `toApiError`, so call sites branch on the
 * predicates below rather than sniffing `axios.isAxiosError`.
 */
export class ApiError extends Error {
    /** Real HTTP status. `0` means the request never reached the server. */
    readonly status: number;
    /** Mirrors `status` — parsed from the error body, so code working from the JSON alone can still branch. */
    readonly code: number;
    readonly fieldErrors?: Record<string, string>;

    constructor(message: string, status: number, fieldErrors?: Record<string, string>) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = status;
        this.fieldErrors = fieldErrors;
    }
}

type ErrorBody = {
    code?: number;
    message?: string;
    fieldErrors?: Record<string, string>;
};

const NETWORK_MESSAGE = 'Can’t reach the server. Check your connection and try again.';
const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

export function toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error;

    if (error instanceof AxiosError) {
        const response = error.response;

        // No response at all: DNS failure, timeout, offline, CORS. Status 0 distinguishes it
        // from a real 5xx, because the two want different copy ("check your connection" vs "try again").
        if (!response) return new ApiError(NETWORK_MESSAGE, 0);

        const body = (response.data ?? {}) as ErrorBody;
        return new ApiError(body.message ?? GENERIC_MESSAGE, response.status, body.fieldErrors);
    }

    // Anything else (a Zod parse failure, a thrown bug) is not copy for a person: log it, show the generic line.
    console.error(error);
    return new ApiError(GENERIC_MESSAGE, 0);
}

export const isUnauthorized = (error: unknown): boolean => error instanceof ApiError && error.status === 401;
export const isForbidden = (error: unknown): boolean => error instanceof ApiError && error.status === 403;
export const isConflict = (error: unknown): boolean => error instanceof ApiError && error.status === 409;
export const isNotFound = (error: unknown): boolean => error instanceof ApiError && error.status === 404;
export const isServerError = (error: unknown): boolean => error instanceof ApiError && error.status >= 500;
export const isNetworkError = (error: unknown): boolean => error instanceof ApiError && error.status === 0;

export const isValidationError = (error: unknown): boolean =>
    error instanceof ApiError && (error.status === 422 || error.fieldErrors !== undefined);
