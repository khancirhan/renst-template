import { Injectable } from '@nestjs/common';
import { AppError } from '@repo/nest-common';
import * as argon2 from 'argon2';
import { Database } from '@/database/database';
import { LOCKED, NO_MATCH, NO_TENANT, triesLeft } from '../constants/messages';
import { AuthRepository } from '../repositories/auth.repository';
import { TokenService } from './token.service';

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

let dummyHashPromise: Promise<string> | undefined;
/** A real argon2 hash to verify against when the account doesn't exist. Computed once, on first use. */
const dummyHash = () => (dummyHashPromise ??= argon2.hash('no-such-account'));

/**
 * Sign-in and refresh: who may get a token, and for which tenant. The token mechanics are `TokenService`'s.
 *
 * `login` checks the password and issues both tokens; `refresh` re-checks the account and its membership
 * before issuing a new access token, so a disabled account or a suspended membership stops at the next refresh.
 */
@Injectable()
export class AuthService {
    constructor(
        private readonly database: Database,
        private readonly authRepository: AuthRepository,
        private readonly tokenService: TokenService,
    ) {}

    async login(email: string, password: string, keepSignedIn: boolean) {
        const account = await this.database.transaction((tx) => this.authRepository.findByEmail(tx, email));
        if (account?.status !== 'active') {
            // Same argon2 cost as a real check, so response time doesn't reveal whether the account exists.
            await argon2.verify(await dummyHash(), password);
            throw AppError.unauthorized(NO_MATCH);
        }
        if (account.lockedUntil && account.lockedUntil > new Date()) throw AppError.unauthorized(LOCKED);

        if (!(await argon2.verify(account.passwordHash, password))) {
            const failure = await this.database.transaction((tx) =>
                this.authRepository.recordFailedLogin(tx, account.id, MAX_FAILED_LOGINS, LOCK_MINUTES),
            );
            const remaining = failure ? MAX_FAILED_LOGINS - failure.failedLoginCount : 0;
            throw AppError.unauthorized(remaining > 0 ? triesLeft(remaining) : LOCKED);
        }

        const tenantId = await this.database.transaction(async (tx) => {
            // A parallel wrong password may have locked the account since the check above.
            if (!(await this.authRepository.recordSuccessfulLogin(tx, account.id))) throw AppError.unauthorized(LOCKED);
            const [first] = await this.authRepository.findMemberships(tx, account.id);
            return first?.tenantId ?? null;
        });
        if (!tenantId) throw AppError.unauthorized(NO_TENANT);

        return {
            accessToken: this.tokenService.signAccessToken(account.id, tenantId),
            refreshToken: this.tokenService.signRefreshToken(account.id, keepSignedIn),
        };
    }

    async refresh(refreshToken: string): Promise<string> {
        const payload = await this.tokenService.verifyRefreshToken(refreshToken);
        const tenantId = await this.database.transaction(async (tx) => {
            const account = await this.authRepository.findById(tx, payload.sub);
            if (account?.status !== 'active') return null;
            const [first] = await this.authRepository.findMemberships(tx, account.id);
            return first?.tenantId ?? null;
        });
        if (!tenantId) throw AppError.unauthorized();
        return this.tokenService.signAccessToken(payload.sub, tenantId);
    }
}
