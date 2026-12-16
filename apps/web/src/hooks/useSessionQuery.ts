import { apiClient, useDataQuery } from '@repo/api-client';
import { type SessionDto, sessionSchema } from '@repo/web-schemas';
import { sessionQueryKeys } from './sessionQueryKeys';

/**
 * `GET /me`. One options object serves both readers, so there is one cache entry: the access route warms it in
 * `beforeLoad`, and `SessionSync` reads the same key. Invalidate `sessionQueryKeys.all` after a role change.
 */
async function fetchSession(): Promise<SessionDto> {
    const { data } = await apiClient.get<unknown>('/me');
    return sessionSchema.parse(data);
}

export const sessionQueryOptions = {
    queryKey: sessionQueryKeys.detail(),
    queryFn: fetchSession,
    staleTime: 5 * 60_000,
};

export function useSessionQuery() {
    return useDataQuery(sessionQueryOptions);
}
