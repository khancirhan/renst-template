import { Injectable } from '@nestjs/common';
import type { SessionDto } from '@repo/web-schemas';
import type { SessionRepository } from '../repositories/session.repository';

type SessionRow = NonNullable<Awaited<ReturnType<SessionRepository['findSession']>>>;

@Injectable()
export class SessionMapper {
    /** `permissions` are the guard's (already resolved), sorted so the response is stable. */
    toSession(row: SessionRow, permissions: ReadonlySet<string>): SessionDto {
        return {
            account: { id: row.accountId, name: row.accountName, email: row.accountEmail },
            tenant: { id: row.tenantId, name: row.tenantName, timezone: row.tenantTimezone },
            role: { key: row.roleKey, label: row.roleLabel },
            permissions: [...permissions].sort(),
        };
    }
}
