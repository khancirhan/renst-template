import { z } from 'zod';

/**
 * The wire envelope (docs/api-contracts.md). Success responses carry the data directly: no `success` flag,
 * no wrapper key for a single entity (the body IS the DTO, parsed with the entity's own schema). A paginated
 * list is the one case that needs a wrapper: `count` alongside `items`.
 */
export function listResponseSchema<S extends z.ZodType>(itemSchema: S) {
    return z.object({
        items: z.array(itemSchema),
        /** Total matching rows (not just this page), for the page count. */
        count: z.number().int(),
    });
}

/**
 * Error body. `code` mirrors the real HTTP status (`AppError.status`), so code working from the parsed JSON
 * alone can still branch on it. `fieldErrors` is keyed by the wire field name (`name`, `rows.0.label`).
 */
export const errorResponseSchema = z.object({
    code: z.number().int(),
    message: z.string(),
    fieldErrors: z.record(z.string(), z.string()).optional(),
});
export type ErrorResponseDto = z.infer<typeof errorResponseSchema>;

/** Query params every paginated list accepts. Query strings arrive as strings, hence `coerce`. */
export const paginationQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(25),
});
export type PaginationQueryDto = z.infer<typeof paginationQuerySchema>;
