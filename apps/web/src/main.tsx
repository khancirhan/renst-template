import { clearAccessToken, configureApiClient, getAccessToken } from '@repo/api-client';
import { toast } from '@repo/ui';
import { CLIENT_VERSION } from '@repo/web-schemas';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@repo/ui/styles.css';
import { AppProviders } from '@/app/AppProviders';
import { refreshAccessToken } from '@/lib/auth';
import { queryClient } from '@/lib/query-client';
import { routes } from '@/lib/routes';
import { router } from '@/router';
import { clearSession } from '@/session';

// Before the first render, so no query can fire against an unconfigured client.
configureApiClient({
    baseURL: '/api',
    withCredentials: true,
    getAccessToken,
    onRefresh: refreshAccessToken,
    // The refresh cookie is gone or no longer valid: forget everything this tab knew and start over.
    onAuthFailure: () => {
        clearAccessToken();
        clearSession();
        queryClient.clear();
        window.location.replace(routes.login);
    },
    clientVersion: CLIENT_VERSION,
    // The API needs a newer build than this tab runs (a breaking change was deployed).
    onOutdated: () =>
        toast('A new version is ready.', {
            duration: Number.POSITIVE_INFINITY,
            action: { label: 'Reload', onClick: () => window.location.reload() },
        }),
});

/**
 * Awaited before the first render: the access route fetches the session in `beforeLoad`, so a worker that is
 * only starting would lose the race. Reads `import.meta.env.VITE_ENABLE_MOCKS` directly: Vite replaces it with
 * a literal, so a build without the flag drops this branch and never ships msw.
 */
async function startMocks(): Promise<void> {
    if (import.meta.env.VITE_ENABLE_MOCKS !== 'true') return;
    const { worker } = await import('@mocks/browser');
    await worker.start({ onUnhandledRequest: 'warn' });
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

// A failed worker start must not leave a blank page: log it and render anyway.
startMocks()
    .catch((error) => console.error('Mock worker failed to start', error))
    .then(() => {
        createRoot(rootElement).render(
            <StrictMode>
                <AppProviders>
                    <RouterProvider router={router} />
                </AppProviders>
            </StrictMode>,
        );
    });
