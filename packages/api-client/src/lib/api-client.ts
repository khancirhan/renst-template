import axios, { type AxiosRequestConfig } from 'axios';
import { toApiError } from './error';

/**
 * ONE shared axios instance. Per-app settings are applied to it at boot via
 * `configureApiClient`, rather than by constructing a second one.
 */
export const apiClient = axios.create({
    headers: { 'Content-Type': 'application/json' },
});

export interface ApiClientConfig {
    baseURL: string;
    /** Send the httpOnly refresh cookie. */
    withCredentials?: boolean;
    getAccessToken?: () => string | null;
    /** Called on a 401; the retry uses whatever token this resolves with. Null = signed out; a rejection = try later (stays signed in). */
    onRefresh?: () => Promise<string | null>;
    /** Refresh failed: clear the token and send the person to /login. */
    onAuthFailure?: () => void;
    /** This build's `CLIENT_VERSION` (from the app's `@repo/*-schemas`). */
    clientVersion?: number;
    /** Called once, the first time a response's `X-Min-Client-Version` is above `clientVersion`. */
    onOutdated?: () => void;
}

/** `_retried` stops a second 401 from looping; `_token` is the token the request was sent with. */
type RetriableConfig = AxiosRequestConfig & { _retried?: boolean; _token?: string | null };

let configured = false;

export function configureApiClient(config: ApiClientConfig): void {
    // Vite re-executes modules on HMR; without this the interceptor stack grows on every reload.
    if (configured) return;
    configured = true;

    apiClient.defaults.baseURL = config.baseURL;
    apiClient.defaults.withCredentials = config.withCredentials ?? false;

    apiClient.interceptors.request.use((request) => {
        const token = config.getAccessToken?.() ?? null;
        (request as RetriableConfig)._token = token;
        if (token) request.headers.set('Authorization', `Bearer ${token}`);
        return request;
    });

    /**
     * One refresh for any number of 401s. Concurrent ones share the promise in flight; one that
     * lands after it settled sees a newer token than it was sent with and just retries.
     */
    let refreshInFlight: Promise<string | null> | null = null;
    const refreshOnce = () => {
        refreshInFlight ??= (config.onRefresh?.() ?? Promise.resolve(null)).finally(() => {
            refreshInFlight = null;
        });
        return refreshInFlight;
    };

    let outdated = false;
    const checkVersion = (headers: Record<string, unknown> | undefined) => {
        // A missing header is NaN, and NaN > n is false.
        if (outdated || !(Number(headers?.['x-min-client-version']) > (config.clientVersion ?? Infinity))) return;
        outdated = true;
        config.onOutdated?.();
    };

    // Every rejection is an `ApiError`, so call sites branch on the `is*` predicates.
    apiClient.interceptors.response.use(
        (response) => {
            checkVersion(response.headers);
            return response;
        },
        async (error: unknown) => {
            checkVersion((error as { response?: { headers?: Record<string, unknown> } }).response?.headers);
            const apiError = toApiError(error);
            const request = (error as { config?: RetriableConfig }).config;

            // A 401 on a request sent without a token (sign-in itself) is the answer, not an expiry.
            if (apiError.status !== 401 || !config.onRefresh || !request?._token || request._retried) {
                return Promise.reject(apiError);
            }
            request._retried = true;

            const current = config.getAccessToken?.() ?? null;
            let token: string | null;
            try {
                token = current && current !== request._token ? current : await refreshOnce();
            } catch {
                // The refresh itself failed (network, 5xx): fail this request, keep the person signed in.
                return Promise.reject(apiError);
            }
            if (!token) {
                config.onAuthFailure?.();
                return Promise.reject(apiError);
            }
            return apiClient.request(request);
        },
    );
}
