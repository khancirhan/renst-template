import { Outlet } from '@tanstack/react-router';
import { type ReactElement, useEffect } from 'react';
import { useSessionQuery } from '@/hooks/useSessionQuery';
import { setSession } from '@/session';

/**
 * Keeps the session store in step with the query cache.
 *
 * Not a gate, despite sitting on the access route: `beforeLoad` does the gating,
 * by awaiting the session before any descendant renders. By the time this mounts
 * the store is already written, so it renders nothing of its own.
 *
 * What it adds is the subscription. `beforeLoad` runs once per navigation, so
 * without a mounted subscriber an `invalidateQueries(sessionQueryKeys.all)` —
 * after a role edit — would refresh the cache and leave the
 * store, and therefore every `<Gate>`, holding the old permissions.
 *
 * This effect is the one seam the store costs us over a context provider, which
 * derives its value during render and cannot drift.
 */
export function SessionSync(): ReactElement {
    const { data } = useSessionQuery();

    useEffect(() => {
        if (data) setSession(data);
    }, [data]);

    return <Outlet />;
}
