import type { SessionDto } from '@repo/web-schemas';
import { create } from 'zustand';

/**
 * The session, held in a module store rather than a context provider, because it is read outside React too:
 * a route's `beforeLoad` permission guard, the API client's refresh. A hook can't be called from either.
 * The permission `Set` is derived once here, on write, so `can()` is a hash lookup.
 *
 * `setSession` is called from two places only: the access route's `beforeLoad` and `SessionSync`, both with
 * what TanStack Query resolved. The query cache owns fetching; this is a read-only projection of it.
 */
type SessionState = {
    session: SessionDto | null;
    permissions: ReadonlySet<string>;
};

const EMPTY: SessionState = { session: null, permissions: new Set<string>() };

export const useSessionStore = create<SessionState>(() => EMPTY);

export function setSession(session: SessionDto): void {
    useSessionStore.setState({ session, permissions: new Set(session.permissions) });
}

/**
 * Must run on sign-out: a module store outlives a React tree, so without this the next person at a shared
 * computer renders the previous person's permissions until a hard reload.
 */
export function clearSession(): void {
    useSessionStore.setState(EMPTY);
}

/** Non-React read. Null before the gate resolves. */
export function getSession(): SessionDto | null {
    return useSessionStore.getState().session;
}

/** Non-React permission check, for route guards. Denies while the session is unresolved. */
export function canAccess(permission: string): boolean {
    return useSessionStore.getState().permissions.has(permission);
}
