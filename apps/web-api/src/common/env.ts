import { z } from 'zod';

/**
 * Every tunable the API reads from the environment, validated once at import time, so a malformed value
 * crashes at boot with the field named. `load-env.ts` fills `process.env` first. Every name carries this
 * API's prefix (`WEB_API_`), so several APIs can share the repo-root `.env`.
 *
 * Security invariants (the refresh cookie's `httpOnly`, `secure`, `sameSite`) are not configuration and stay
 * literal where they are used.
 */
const durationSeconds = z.coerce.number().int().positive();

const envSchema = z.object({
    WEB_API_PORT: z.coerce.number().int().positive().default(3333),

    // 32 characters is the floor for HS256 to carry 256 bits. Generate with: openssl rand -hex 32
    WEB_API_JWT_ACCESS_SECRET: z.string().min(32),
    WEB_API_JWT_REFRESH_SECRET: z.string().min(32),

    // The refresh TTL is the single source for the JWT's `expiresIn` and the cookie's `maxAge`.
    WEB_API_ACCESS_TOKEN_TTL_SECONDS: durationSeconds.default(15 * 60),
    WEB_API_REFRESH_TOKEN_TTL_SECONDS: durationSeconds.default(12 * 60 * 60),

    // How long a resolved membership + permission set is reused: the lag between an admin changing someone's
    // role (or suspending them) and every request seeing it.
    WEB_API_PERMISSIONS_CACHE_TTL_SECONDS: durationSeconds.default(2 * 60),

    NODE_ENV: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
    const issues = parsed.error.issues.map((issue) => `  ${issue.path.join('.')}: ${issue.message}`).join('\n');
    throw new Error(`Invalid environment:\n${issues}`);
}

export const env = {
    port: parsed.data.WEB_API_PORT,
    jwtAccessSecret: parsed.data.WEB_API_JWT_ACCESS_SECRET,
    jwtRefreshSecret: parsed.data.WEB_API_JWT_REFRESH_SECRET,
    accessTokenTtlSeconds: parsed.data.WEB_API_ACCESS_TOKEN_TTL_SECONDS,
    refreshTokenTtlSeconds: parsed.data.WEB_API_REFRESH_TOKEN_TTL_SECONDS,
    permissionsCacheTtlSeconds: parsed.data.WEB_API_PERMISSIONS_CACHE_TTL_SECONDS,
} as const;
