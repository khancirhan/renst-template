/**
 * The environment every spec runs with (vitest.config.mts). Never the repo-root `.env`: tests must not reach
 * real services. When a real database lands, point it at a throwaway test database here (docs/backend.md › Tests).
 */
export const testEnv = {
    WEB_API_JWT_ACCESS_SECRET: 'test-access-secret-0123456789abcdef01234567',
    WEB_API_JWT_REFRESH_SECRET: 'test-refresh-secret-0123456789abcdef0123456',
} as const;
