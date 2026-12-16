import { type QueryKey, type UseQueryOptions, type UseQueryResult, useQuery } from '@tanstack/react-query';

export type UseDataQueryResult<TData> = UseQueryResult<TData, Error>;

/**
 * The read hook every feature builds on.
 *
 * Failures land in `error` for the page to render as an `ErrorState` — read
 * hooks never throw at a call site, which is why a GET route adapter needs no
 * try/catch. Mutations are the opposite: `mutateAsync` throws and the call
 * site handles it.
 *
 * Returns the query result as is (not a copy), so TanStack's tracked props still
 * re-render a component only for the fields it reads.
 */
export function useDataQuery<TData, TQueryKey extends QueryKey = QueryKey>(
    options: UseQueryOptions<TData, Error, TData, TQueryKey>,
): UseDataQueryResult<TData> {
    return useQuery(options);
}
