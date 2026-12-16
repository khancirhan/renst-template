import { QueryClient } from '@tanstack/react-query';

/**
 * Global query defaults.
 *
 * `retry: false` is deliberate: a silent
 * triple-retry turns one dead endpoint into three seconds of a spinner that
 * looks like slowness rather than failure. Failures surface immediately as an
 * `ErrorState` with a retry the user chose to press.
 *
 * Nothing polls on a timer by default. Caches move on explicit
 * invalidation after a mutation, and on user action.
 */
export function createQueryClient(): QueryClient {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 30_000,
                gcTime: 5 * 60_000,
                retry: false,
                refetchOnWindowFocus: false,
            },
        },
    });
}
