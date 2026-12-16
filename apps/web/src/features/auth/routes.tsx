import { getAccessToken } from '@repo/api-client';
import { createRoute, redirect } from '@tanstack/react-router';
import { rootRoute } from '@/app/app-route';
import { routes } from '@/lib/routes';
import { SignInPage } from './pages/SignInPage';

/** Outside the session gate: this is where a person without a session lands. */
export const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: routes.login,
    validateSearch: (search: Record<string, unknown>): { signedOut?: true } =>
        search.signedOut === true || search.signedOut === 'true' ? { signedOut: true } : {},
    // A tab that already holds a token has a session: no sign-in screen.
    beforeLoad: () => {
        if (getAccessToken()) throw redirect({ to: '/' });
    },
    component: SignInPage,
});
