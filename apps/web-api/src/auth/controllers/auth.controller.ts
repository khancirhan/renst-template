import { Controller, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { AppError, ZodBody, ZodResponse } from '@repo/nest-common';
import {
    type AuthTokenResponseDto,
    authTokenResponseSchema,
    type LoginRequestDto,
    loginRequestSchema,
} from '@repo/web-schemas';
import type { CookieOptions, Request, Response } from 'express';
import { env } from '@/common/env';
import { Public } from '../decorators/public.decorator';
import { AuthService } from '../services/auth.service';

const REFRESH_COOKIE = 'app_refresh';

/**
 * Invariants, not configuration. `httpOnly` keeps the token from page scripts, `secure` keeps it off plain
 * HTTP (browsers exempt localhost), `lax` blocks cross-site POSTs, and the path sends it to the auth routes only.
 */
const REFRESH_COOKIE_OPTIONS: CookieOptions = { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/auth' };

/** Public and rate-limited per IP: these routes are how a token is obtained. Contract: `auth-schemas.ts`. */
@Controller('auth')
@Public()
@UseGuards(ThrottlerGuard)
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    @Throttle({ default: { limit: 10, ttl: 60_000 } })
    @HttpCode(HttpStatus.OK)
    @ZodResponse(authTokenResponseSchema)
    async login(
        @ZodBody(loginRequestSchema) body: LoginRequestDto,
        @Res({ passthrough: true }) res: Response,
    ): Promise<AuthTokenResponseDto> {
        const { accessToken, refreshToken } = await this.authService.login(
            body.email,
            body.password,
            body.keepSignedIn,
        );
        res.cookie(REFRESH_COOKIE, refreshToken, {
            ...REFRESH_COOKIE_OPTIONS,
            // Without "Keep me signed in" it's a session cookie, gone when the browser closes.
            ...(body.keepSignedIn && { maxAge: env.refreshTokenTtlSeconds * 1000 }),
        });
        return { accessToken };
    }

    @Post('refresh')
    @HttpCode(HttpStatus.OK)
    @ZodResponse(authTokenResponseSchema)
    async refresh(@Req() req: Request): Promise<AuthTokenResponseDto> {
        const token: unknown = req.cookies?.[REFRESH_COOKIE];
        if (typeof token !== 'string' || !token) throw AppError.unauthorized();
        return { accessToken: await this.authService.refresh(token) };
    }

    @Post('logout')
    @HttpCode(HttpStatus.NO_CONTENT)
    logout(@Res({ passthrough: true }) res: Response): void {
        res.clearCookie(REFRESH_COOKIE, REFRESH_COOKIE_OPTIONS);
    }
}
