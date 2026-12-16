import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

/**
 * Mounted once, at the top of the app. The client is passed
 * in rather than created here: the app owns its lifetime, so a re-render can
 * never swap the cache out from under in-flight queries.
 */
export function ApiProvider({ client, children }: { client: QueryClient; children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
