import { Body } from '@nestjs/common';
import type { ZodType } from 'zod';
import { ZodValidationPipe } from '../pipes/zod-validation.pipe';

/**
 * `@Body(new ZodValidationPipe(schema))`, shortened to read as one thing —
 * "this body is validated against this zod schema" — instead of a pipe
 * instantiation inline at every route.
 */
export const ZodBody = (schema: ZodType) => Body(new ZodValidationPipe(schema));
