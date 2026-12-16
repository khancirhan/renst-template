import { redirect } from '@tanstack/react-router';
import { canAccess } from '@/session';

/**
 * A route's `beforeLoad` guard. The nav only hides links; a typed or bookmarked URL reaches the route anyway,
 * so every feature route re-checks its `<resource>.view` here.
 * shortcut: lands on `/`; add an "access denied" screen if people get confused by it.
 */
export function requirePermission(permission: string): void {
    if (!canAccess(permission)) throw redirect({ to: '/' });
}
