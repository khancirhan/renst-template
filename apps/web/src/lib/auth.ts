import { setAccessToken } from '@repo/api-client';
import { authTokenResponseSchema } from '@repo/web-schemas';

/**
 * A new access token from the httpOnly refresh cookie. Null only on a 401: the cookie is missing or no longer
 * valid, so the person is signed out. Anything else (network, a 5xx during a deploy) throws, so the request
 * fails as a normal error and the person stays signed in.
 *
 * Plain `fetch`, not `apiClient`: a 401 here must not re-enter the client's 401 interceptor, which calls this.
 */
async function requestNewAccessToken(): Promise<string | null> {
    const response = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' });
    if (response.status === 401) return null;
    if (!response.ok) throw new Error(`Token refresh failed (${response.status})`);
    const { accessToken } = authTokenResponseSchema.parse(await response.json());
    setAccessToken(accessToken);
    return accessToken;
}

let refreshInFlight: Promise<string | null> | null = null;

/** The one entry point: the route gate and the client's 401 interceptor share a single request when they overlap. */
export function refreshAccessToken(): Promise<string | null> {
    refreshInFlight ??= requestNewAccessToken().finally(() => {
        refreshInFlight = null;
    });
    return refreshInFlight;
}
