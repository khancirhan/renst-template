import { Injectable } from '@nestjs/common';
import { AppError } from '@repo/nest-common';
import type { SessionDto } from '@repo/web-schemas';
import { Database } from '@/database/database';
import { NO_ACCESS } from '../constants/messages';
import { SessionMapper } from '../mappers/session.mapper';
import { SessionRepository } from '../repositories/session.repository';
import type { CurrentContext } from '../types/current-context';

@Injectable()
export class SessionService {
    constructor(
        private readonly database: Database,
        private readonly sessionRepository: SessionRepository,
        private readonly sessionMapper: SessionMapper,
    ) {}

    get(ctx: CurrentContext): Promise<SessionDto> {
        return this.database.withTenantContext(ctx, async (tx) => {
            const row = await this.sessionRepository.findSession(tx, ctx.tenantId, ctx.accountId);
            if (!row) throw AppError.forbidden(NO_ACCESS);
            return this.sessionMapper.toSession(row, ctx.permissions);
        });
    }
}
