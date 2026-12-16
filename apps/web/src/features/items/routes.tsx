import { createRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { shellRoute } from '@/app/app-route';
import { requirePermission } from '@/lib/require-permission';
import { routes } from '@/lib/routes';
import { ItemsPage } from './pages/ItemsPage';

/** Search and page live in the URL, so a reload or a shared link shows the same list. */
const itemsSearchSchema = z.object({
    q: z.string().trim().min(1).optional().catch(undefined),
    page: z.coerce.number().int().min(2).optional().catch(undefined),
});

export const itemsRoute = createRoute({
    getParentRoute: () => shellRoute,
    path: routes.items,
    validateSearch: itemsSearchSchema,
    beforeLoad: () => requirePermission('items.view'),
    component: ItemsPage,
});
