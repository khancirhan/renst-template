import { Query } from '@nestjs/common';
import type { ZodType } from 'zod';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';

/**
 * `@Query(new ZodValidationPipe(schema))`, shortened the same way `ZodBody` is.
 *
 * Query strings arrive as strings, so the schemas these validate have to coerce
 * (`paginationQuerySchema`'s `page`/`limit`) rather than just assert — that is
 * the schema's job, not this decorator's.
 */
export const ZodQuery = (schema: ZodType) => Query(new ZodValidationPipe(schema));
