import { useMemo } from 'react';
import { useSessionStore } from './session-store';
import type { Access } from './session-types';

/**
 * `can('<resource>.<action>')`. Pages compute their write booleans from this once and pass them down
 * (docs/frontend.md rule 7). Denies while the session is unresolved, which never renders in practice: the
 * access route awaits it in `beforeLoad`. Not a security boundary either way: every endpoint re-checks.
 */
export function useAccess(): Access {
    const permissions = useSessionStore((state) => state.permissions);
    // The Set is replaced only when the session is, so this identity is stable across re-renders.
    return useMemo(() => ({ can: (permission) => permissions.has(permission) }), [permissions]);
}
