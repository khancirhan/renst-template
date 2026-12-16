import type { ReactNode } from 'react';
import { useAccess } from './useAccess';

/**
 * Renders `children` only when the caller holds `permission`, so the check stays out of each component's JSX
 * as a bare `if`. Lives in the app, not `@repo/ui`: it reads the session and renders no markup of its own.
 */
export function Gate({
    permission,
    fallback = null,
    children,
}: {
    permission: string;
    /** Shown when the check fails. Default is nothing. */
    fallback?: ReactNode;
    children: ReactNode;
}) {
    const { can } = useAccess();
    return can(permission) ? children : fallback;
}
