import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest } from '../types/authenticated-request';
import type { CurrentContext as Context } from '../types/current-context';

/** `@CurrentContext() ctx: CurrentContext`: reads what `PermissionsGuard` put on the request. */
export const CurrentContext = createParamDecorator(
    (_: unknown, executionContext: ExecutionContext): Context =>
        executionContext.switchToHttp().getRequest<AuthenticatedRequest>().ctx,
);
export type CurrentContext = Context;
