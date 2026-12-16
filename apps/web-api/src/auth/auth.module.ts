import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthController } from './controllers/auth.controller';
import { MeController } from './controllers/me.controller';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PermissionsGuard } from './guards/permissions.guard';
import { SessionMapper } from './mappers/session.mapper';
import { AuthRepository } from './repositories/auth.repository';
import { PermissionsRepository } from './repositories/permissions.repository';
import { SessionRepository } from './repositories/session.repository';
import { AuthService } from './services/auth.service';
import { PermissionsService } from './services/permissions.service';
import { SessionService } from './services/session.service';
import { TokenService } from './services/token.service';

/**
 * `JwtModule.register({})` with no defaults: access and refresh tokens use different secrets and lifetimes,
 * so `TokenService` passes them per call.
 *
 * Both guards are global `APP_GUARD`s, so a new controller is protected by default; `@Public()` opts out. The
 * throttler backs `AuthController`'s `@UseGuards(ThrottlerGuard)`: 60 requests a minute per IP on the auth
 * routes, 10 on `login`.
 */
@Module({
    imports: [JwtModule.register({}), ThrottlerModule.forRoot([{ ttl: 60_000, limit: 60 }])],
    controllers: [AuthController, MeController],
    providers: [
        AuthService,
        AuthRepository,
        TokenService,
        // Global, in this order: identity first, then membership and the route's rule.
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: PermissionsGuard },
        PermissionsService,
        PermissionsRepository,
        SessionService,
        SessionRepository,
        SessionMapper,
    ],
    exports: [TokenService],
})
export class AuthModule {}
