import { z } from 'zod';

/**
 * Sign-in (`apps/web-api/src/auth/`). The access token lives in memory on the client; the refresh token
 * is an httpOnly cookie (`app_refresh`, path `/api/auth`).
 *
 * - `POST /auth/login` with `LoginRequestDto` → 200 `AuthTokenResponseDto`, and sets the refresh cookie
 *   (persistent only when `keepSignedIn`). 401 `That email and password don’t match.` (with the tries left
 *   after a wrong password); 401 `Too many tries. This account is locked for 15 minutes.` after 5 in a row.
 * - `POST /auth/refresh` (refresh cookie required) → 200 `AuthTokenResponseDto`. 401 when the cookie, the
 *   account or its membership is no longer valid.
 * - `POST /auth/logout` → 204, clears the cookie.
 */
export const loginRequestSchema = z.object({
    email: z.string().trim().toLowerCase().min(3),
    password: z.string().min(1),
    keepSignedIn: z.boolean().default(false),
});
export type LoginRequestDto = z.infer<typeof loginRequestSchema>;

export const authTokenResponseSchema = z.object({ accessToken: z.string() });
export type AuthTokenResponseDto = z.infer<typeof authTokenResponseSchema>;
