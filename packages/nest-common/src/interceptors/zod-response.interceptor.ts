import {
    applyDecorators,
    type CallHandler,
    type ExecutionContext,
    Injectable,
    Logger,
    type NestInterceptor,
    SetMetadata,
    UseInterceptors,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, type Observable } from 'rxjs';
import type { ZodType } from 'zod';

const ZOD_RESPONSE_KEY = 'zodResponse';

/**
 * Parses every outgoing payload against the schema the route declares, so a response that drifts
 * from its `@repo/*-schemas` contract fails at the producer (a logged 500), not as a broken screen.
 */
@Injectable()
export class ZodResponseInterceptor implements NestInterceptor {
    private readonly logger = new Logger(ZodResponseInterceptor.name);

    constructor(private readonly reflector: Reflector) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const schema = this.reflector.get<ZodType | undefined>(ZOD_RESPONSE_KEY, context.getHandler());
        if (!schema) return next.handle();

        return next.handle().pipe(map((payload) => this.validate(schema, payload, context)));
    }

    /**
     * `safeParse` and a plain `Error`, deliberately not a thrown `ZodError`:
     * `AllExceptionsFilter` turns a `ZodError` into a 422 with `fieldErrors`,
     * which is the right answer for a bad *request* and exactly the wrong one
     * here. A response that does not match its own contract is a server defect,
     * so it must be a logged 500 — telling the client its input was invalid
     * would send whoever is debugging in the wrong direction entirely.
     */
    private validate(schema: ZodType, payload: unknown, context: ExecutionContext): unknown {
        const result = schema.safeParse(payload);
        if (result.success) return result.data;

        const handler = `${context.getClass().name}.${context.getHandler().name}`;
        const issues = result.error.issues
            .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
            .join('; ');

        this.logger.error(`Response from ${handler} does not match its schema — ${issues}`);
        throw new Error(`Invalid response shape from ${handler}`);
    }
}

/**
 * `@ZodResponse(itemListResponseSchema)` — declares what a route returns, and
 * enforces it.
 *
 * Returns the *parsed* value rather than the handler's own object, so anything
 * the schema strips (a column selected for a predicate but not part of the
 * contract) cannot leak onto the wire.
 */
export const ZodResponse = (schema: ZodType) =>
    applyDecorators(SetMetadata(ZOD_RESPONSE_KEY, schema), UseInterceptors(ZodResponseInterceptor));
