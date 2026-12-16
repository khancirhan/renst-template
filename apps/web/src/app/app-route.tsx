import { getAccessToken, type QueryClient } from '@repo/api-client';
import { createRootRouteWithContext, createRoute, Outlet, redirect } from '@tanstack/react-router';
import { SessionSync } from '@/app/SessionSync';
import { AppLayout } from '@/components/AppLayout';
import { AppPending } from '@/components/AppPending';
import { sessionQueryOptions } from '@/hooks/useSessionQuery';
import { refreshAccessToken } from '@/lib/auth';
import { routes } from '@/lib/routes';
import { setSession } from '@/session';

export interface RouterContext {
    queryClient: QueryClient;
}

export const rootRoute = createRootRouteWithContext<RouterContext>()({
    component: Outlet,
});

/**
 * The session gate. There is no SSR, so "who is this" is a client-side query, awaited here before any
 * descendant renders: the shell never paints against a half-known session, and `useSession()` is non-null
 * everywhere below. No access token in memory (a reload, a new tab) means asking the refresh cookie for one
 * first; when that fails too, the person signs in.
 */
export const accessRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: 'access',
    beforeLoad: async ({ context }) => {
        if (!(getAccessToken() ?? (await refreshAccessToken()))) throw redirect({ to: routes.login });
        setSession(
            await context.queryClient.fetchQuery({ ...sessionQueryOptions, staleTime: Number.POSITIVE_INFINITY }),
        );
    },
    pendingComponent: AppPending,
    component: SessionSync,
});

export const shellRoute = createRoute({
    getParentRoute: () => accessRoute,
    id: 'shell',
    component: AppLayout,
});

/** Where `/` lands. Change it when the app has a home screen. */
export const indexRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: '/',
    beforeLoad: () => {
        throw redirect({ to: routes.items });
    },
});
