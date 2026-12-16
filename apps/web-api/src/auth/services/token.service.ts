import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppError } from '@repo/nest-common';
import { env } from '@/common/env';
import type { AccessTokenPayload, RefreshTokenPayload, TokenKind, Verified } from '../types/jwt-payload';

/**
 * The only place that touches token secrets or `JwtService`. Scope: signature, expiry and token kind. Who may
 * get a token is `AuthService`'s call.
 */
@Injectable()
export class TokenService {
    constructor(private readonly jwtService: JwtService) {}

    signAccessToken(accountId: string, tenantId: string): string {
        const payload: AccessTokenPayload = { sub: accountId, tid: tenantId, tkn: 'access' };
        return this.jwtService.sign(payload, { secret: env.jwtAccessSecret, expiresIn: env.accessTokenTtlSeconds });
    }

    signRefreshToken(accountId: string, keepSignedIn: boolean): string {
        const payload: RefreshTokenPayload = { sub: accountId, tkn: 'refresh', ksi: keepSignedIn };
        return this.jwtService.sign(payload, { secret: env.jwtRefreshSecret, expiresIn: env.refreshTokenTtlSeconds });
    }

    verifyAccessToken(token: string): Promise<Verified<AccessTokenPayload>> {
        return this.verify<AccessTokenPayload>('access', token, env.jwtAccessSecret);
    }

    verifyRefreshToken(token: string): Promise<Verified<RefreshTokenPayload>> {
        return this.verify<RefreshTokenPayload>('refresh', token, env.jwtRefreshSecret);
    }

    private async verify<T extends { tkn: TokenKind }>(kind: TokenKind, token: string, secret: string) {
        let payload: Verified<T>;
        try {
            payload = await this.jwtService.verifyAsync<Verified<T>>(token, { secret });
        } catch {
            // Expired, tampered with or signed elsewhere: one answer, no hint which.
            throw AppError.unauthorized();
        }
        if (payload.tkn !== kind) throw AppError.unauthorized();
        return payload;
    }
}
