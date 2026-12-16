import { Injectable } from '@nestjs/common';
import type { Tx } from '@/database/database';

@Injectable()
export class SessionRepository {
    /** Account, tenant and role for `/me`; null when the membership is gone. */
    async findSession(tx: Tx, tenantId: string, accountId: string) {
        const account = tx.tables.account.get(accountId);
        const tenant = tx.tables.tenant.get(tenantId);
        const membership = [...tx.tables.membership.values()].find(
            (m) => m.tenantId === tenantId && m.accountId === accountId && m.status === 'active',
        );
        const role = membership ? tx.tables.role.get(membership.roleId) : undefined;
        if (!account || !tenant || !role) return null;
        return {
            accountId: account.id,
            accountName: account.name,
            accountEmail: account.email,
            tenantId: tenant.id,
            tenantName: tenant.name,
            tenantTimezone: tenant.timezone,
            roleKey: role.key,
            roleLabel: role.label,
        };
    }
}
