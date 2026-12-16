import { Injectable, type PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';

/**
 * Wraps a `@repo/*-schemas` zod schema as a Nest pipe; `ZodBody(schema)` / `ZodQuery(schema)` are
 * the spelled-short forms. Schemas are plain zod objects, not classes, so Nest can't resolve one
 * by reflection; each route passes its own.
 *
 * A failure is left as a raw `ZodError`: `AllExceptionsFilter` is the one place it becomes the
 * 422 `{ code, message, fieldErrors }` body.
 */
@Injectable()
export class ZodValidationPipe implements PipeTransform {
    constructor(private readonly schema: ZodType) {}

    transform(value: unknown) {
        return this.schema.parse(value);
    }
}
