import { z } from 'zod';

/**
 * `GET /me` (any signed-in member): who is signed in, which tenant they act in, and what they may reach.
 * Fetched once by the web app's access route before any screen renders (docs/frontend.md).
 *
 * The server owns `permissions`; the client owns routes, icons and labels (`nav-catalog.ts`). Only facts that
 * change on sign-in or a role change belong here. Anything that moves during the day (counts, unread badges)
 * is its own query, so it can be refetched without refetching who the person is.
 */
export const sessionSchema = z.object({
    account: z.object({ id: z.string(), name: z.string(), email: z.string() }),
    /** The tenant this session acts in: the only one the token names. */
    tenant: z.object({
        id: z.string(),
        name: z.string(),
        /** IANA zone. "Today" and every date the person sees is in this zone, never the browser's. */
        timezone: z.string(),
    }),
    role: z.object({ key: z.string(), label: z.string() }),
    /** `<resource>.<view|add|edit|delete>` keys (apps/web-api/src/auth/constants/permissions.ts). */
    permissions: z.array(z.string()),
});
export type SessionDto = z.infer<typeof sessionSchema>;
