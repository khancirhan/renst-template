import { MOCK_PASSWORD } from '@mocks/session-mock';
import { clearAccessToken, configureApiClient, getAccessToken } from '@repo/api-client';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { AppProviders } from '@/app/AppProviders';
import { refreshAccessToken } from '@/lib/auth';
import { queryClient } from '@/lib/query-client';
import { routes } from '@/lib/routes';
import { router as appRouter } from '@/router';
import { clearSession } from '@/session';

/** `configureApiClient` only takes its first config, so `onAuthFailure` reads the latest render's router from here. */
let currentRouter: typeof appRouter;

/**
 * Renders the real route tree at `path`, wired like `main.tsx`. Each call gets a fresh router on memory history,
 * so a test never starts on the previous test's screen. Assert locations on the returned `router`.
 */
export function renderApp(path: string): { user: UserEvent; router: typeof appRouter } {
    const router = createRouter({ ...appRouter.options, history: createMemoryHistory({ initialEntries: [path] }) });
    currentRouter = router;
    configureApiClient({
        baseURL: '/api',
        withCredentials: true,
        getAccessToken,
        onRefresh: refreshAccessToken,
        // jsdom can't `location.replace`: navigate in-app, then clear (cleared first, the shell would throw).
        onAuthFailure: () => {
            clearAccessToken();
            void currentRouter.navigate({ to: routes.login }).then(() => {
                clearSession();
                queryClient.clear();
            });
        },
    });
    render(
        <AppProviders>
            <RouterProvider router={router} />
        </AppProviders>,
    );
    return { user: userEvent.setup(), router };
}

/** Signs in through the UI, as a person would; tests never seed the session store directly. */
export async function signIn(user: UserEvent, email: string, password = MOCK_PASSWORD): Promise<void> {
    await user.type(await screen.findByLabelText('Email'), email);
    await user.type(screen.getByLabelText('Password'), password);
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
}
