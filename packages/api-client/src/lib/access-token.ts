/**
 * The access token, held in memory only: never localStorage or a cookie, so a script injected into
 * the page can't read it back later, and a closed tab forgets it. A reload gets a new one from
 * the httpOnly refresh cookie (`POST /auth/refresh`).
 */
let accessToken: string | null = null;

export function getAccessToken(): string | null {
    return accessToken;
}

export function setAccessToken(token: string): void {
    accessToken = token;
}

export function clearAccessToken(): void {
    accessToken = null;
}
