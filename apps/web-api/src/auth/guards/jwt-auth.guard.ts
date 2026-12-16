import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppError } from '@repo/nest-common';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { TokenService } from '../services/token.service';
import type { AuthenticatedRequest } from '../types/authenticated-request';

/**
 * Verifies the access token and sets `request.identity`: who, in which tenant. Identity only, no database
 * read; membership and permissions are `PermissionsGuard`'s job. Registered globally (`AuthModule`): every
 * route needs a token unless it is marked `@Public()`.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(
        private readonly tokenService: TokenService,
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

        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const header = request.headers.authorization;
        if (!header?.startsWith('Bearer ')) throw AppError.unauthorized();

        const payload = await this.tokenService.verifyAccessToken(header.slice('Bearer '.length));
        if (!payload.tid) throw AppError.unauthorized();

        request.identity = { accountId: payload.sub, tenantId: payload.tid };
        return true;
    }
}
