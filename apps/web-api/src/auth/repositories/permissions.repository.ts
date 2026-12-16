import { Injectable } from '@nestjs/common';
import type { Tx } from '@/database/database';

@Injectable()
export class PermissionsRepository {
    /** The role's keys for an active membership of an active account in this tenant; null when there is none. */
    async findPermissions(tx: Tx, tenantId: string, accountId: string): Promise<string[] | null> {
        const account = tx.tables.account.get(accountId);
        if (account?.status !== 'active') return null;
        for (const m of tx.tables.membership.values()) {
            if (m.tenantId !== tenantId || m.accountId !== accountId || m.status !== 'active') continue;
            const role = tx.tables.role.get(m.roleId);
            return role?.tenantId === tenantId ? [...role.permissions] : null;
        }
        return null;
    }
}
