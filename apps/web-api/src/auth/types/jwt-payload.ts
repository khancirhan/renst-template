/**
 * Token claims (docs/backend.md › Auth).
 *
 * - `tkn` is the token's kind. Separate secrets already keep access and refresh apart; `TokenService` also
 *   asserts this claim, so a misconfigured pair of equal secrets still can't swap them.
 * - `tid` (access only) is the tenant the person acts in. The refresh token names no tenant: it stands for
 *   the person, and the membership is re-read on every refresh.
 * - `ksi` (refresh only) is "Keep me signed in".
 *
 * No roles or permissions: with no revocation list, anything signed here can't be withdrawn before it
 * expires, so `PermissionsGuard` resolves them per request instead.
 */
export type TokenKind = 'access' | 'refresh';

export interface AccessTokenPayload {
    sub: string;
    tid: string;
    tkn: 'access';
}

export interface RefreshTokenPayload {
    sub: string;
    tkn: 'refresh';
    ksi: boolean;
}

/** `@nestjs/jwt` adds `iat`/`exp` on sign; verification hands them back. */
export type Verified<T> = T & { iat: number; exp: number };
