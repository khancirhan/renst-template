import { ApiProvider } from '@repo/api-client';
import { Toaster } from '@repo/ui';
import type { ReactNode } from 'react';
import { queryClient } from '@/lib/query-client';

/** Mounted once, above the router. The same client is the router's context, so `beforeLoad` shares its cache. */
export function AppProviders({ children }: { children: ReactNode }) {
    return (
        <ApiProvider client={queryClient}>
            {children}
            <Toaster />
        </ApiProvider>
    );
}
