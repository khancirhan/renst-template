import type { SessionDto } from '@repo/web-schemas';
import { useSessionStore } from './session-store';

/**
 * Who you are and where you are: account, tenant, role.
 *
 * Kept separate from `useAccess` so a call site declares which it depends on —
 * formatting a date and hiding a delete button are different concerns, and
 * one hook returning both makes "who reads the session" ungreppable.
 *
 * Throws rather than returning a permissive default — an unresolved session must
 * not read as "allowed". Unreachable in the app (the access route awaits it in
 * `beforeLoad`); it catches a component rendered outside that tree, in a test or
 * in isolation.
 */
export function useSession(): SessionDto {
    const session = useSessionStore((state) => state.session);

    if (!session) {
        throw new Error('useSession: no session — render below the access route, or call setSession() in a test.');
    }

    return session;
}
