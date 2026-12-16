import { createRouter } from '@tanstack/react-router';
import { accessRoute, indexRoute, rootRoute, shellRoute } from '@/app/app-route';
import { AppErrorState } from '@/components/AppErrorState';
import { AppNotFound } from '@/components/AppNotFound';
import { loginRoute } from '@/features/auth/routes';
import { itemsRoute } from '@/features/items/routes';
import { queryClient } from '@/lib/query-client';

/**
 * Code-based routes, assembled here by hand: no generated route tree, so the whole tree reads in one place.
 * Each feature exports its routes from `features/<name>/routes.tsx`. Sign-in sits outside the session gate.
 */
const routeTree = rootRoute.addChildren([
    accessRoute.addChildren([shellRoute.addChildren([indexRoute, itemsRoute])]),
    loginRoute,
]);

export const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultErrorComponent: AppErrorState,
    defaultNotFoundComponent: AppNotFound,
});

declare module '@tanstack/react-router' {
    interface Register {
        router: typeof router;
    }
}
