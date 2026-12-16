import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppError } from '@repo/nest-common';
import { FORBIDDEN } from '../constants/messages';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { ACCESS_RULE_KEY, MEMBER_RULE } from '../decorators/require-permission.decorator';
import { PermissionsService } from '../services/permissions.service';
import type { AuthenticatedRequest } from '../types/authenticated-request';

/**
 * Global, runs after `JwtAuthGuard`. Confirms the caller's active membership in the token's tenant, resolves
 * their permissions, enforces the route's rule and sets `request.ctx`.
 *
 * Fails closed: a route with neither `@RequirePermission` nor `@RequireMember` is a 403, so a forgotten
 * decorator can never mean "any signed-in person".
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(
        private readonly permissionsService: PermissionsService,
        private readonly reflector: Reflector,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        if (
            this.reflector.getAllAndOverride<boolean | undefined>(IS_PUBLIC_KEY, [
                context.getHandler(),
                context.getClass(),
            ])
        ) {
            return true;
        }

        const rule = this.reflector.get<string[] | typeof MEMBER_RULE | undefined>(
            ACCESS_RULE_KEY,
            context.getHandler(),
        );
        if (!rule) throw AppError.forbidden('Route has no permission rule.');

        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const permissions = await this.permissionsService.resolve(request.identity);
        if (rule !== MEMBER_RULE && !rule.some((key) => permissions.has(key))) throw AppError.forbidden(FORBIDDEN);

        request.ctx = { ...request.identity, permissions };
        return true;
    }
}
