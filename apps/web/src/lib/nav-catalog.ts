import { Boxes, type LucideIcon } from 'lucide-react';
import { type AppPath, routes } from './routes';

/**
 * Every screen in the sidebar, in order. The server sends `permissions`; this filters on them. Hiding a link
 * is not access control: each route re-checks in `beforeLoad`, and the API re-checks every request.
 */
export type NavEntry = {
    id: string;
    label: string;
    icon: LucideIcon;
    group: 'main' | 'settings';
    route: AppPath;
    /** `null` = anyone with a session. */
    permission: string | null;
};

export const NAV_CATALOG: readonly NavEntry[] = [
    { id: 'items', label: 'Items', icon: Boxes, group: 'main', route: routes.items, permission: 'items.view' },
];
