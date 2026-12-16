import { z } from 'zod';
import { listResponseSchema, paginationQuerySchema } from '../common/response';

/**
 * Items: the worked example every new resource copies (docs/backend.md, docs/frontend.md).
 * Implemented by `apps/web-api/src/item/`, mocked by `apps/web/mocks/handlers.ts`.
 *
 * - `GET /items?page&limit&q` (`items.view`) → 200 `ItemListResponseDto`, ordered by name. `q` matches
 *   the name, case-insensitive. `count` is every match, not just this page.
 * - `POST /items` (`items.add`) with `ItemWriteDto` → 201 `ItemListItemDto`.
 * - `PATCH /items/:id` (`items.edit`) with the whole `ItemWriteDto` → 200 `ItemListItemDto`. 404 `Item not found.`
 * - A duplicate name (case-insensitive, trimmed, among this tenant's live items) → 422
 *   `{ fieldErrors: { name: '“<name>” is already in the list.' } }`.
 * - `DELETE /items/:id` (`items.delete`) → 204, a soft delete. 404 `Item not found.`. An active item → 409
 *   `<name> is active. Turn it off before deleting it.`
 * - Another tenant's item is a 404, never a 403.
 */
export const itemStatusSchema = z.enum(['active', 'inactive']);
export type ItemStatusDto = z.infer<typeof itemStatusSchema>;

export const itemListItemSchema = z.object({
    id: z.string(),
    name: z.string(),
    status: itemStatusSchema,
    /** ISO UTC. The client formats it in the tenant's timezone. */
    updatedAt: z.string(),
});
export type ItemListItemDto = z.infer<typeof itemListItemSchema>;

export const itemListQuerySchema = paginationQuerySchema.extend({
    q: z.string().trim().max(100).optional(),
});
export type ItemListQueryDto = z.infer<typeof itemListQuerySchema>;

export const itemListResponseSchema = listResponseSchema(itemListItemSchema);
export type ItemListResponseDto = z.infer<typeof itemListResponseSchema>;

/** Body of both POST and PATCH; PATCH sends the whole thing. */
export const itemWriteSchema = z.object({
    name: z.string().trim().min(2).max(60),
    status: itemStatusSchema,
});
export type ItemWriteDto = z.infer<typeof itemWriteSchema>;
