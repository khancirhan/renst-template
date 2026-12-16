import { Injectable } from '@nestjs/common';
import type { Tx } from '@/database/database';

/**
 * Accounts and memberships for sign-in. Runs before any tenant is known, so the service uses
 * `database.transaction`, not `withTenantContext`.
 */
@Injectable()
export class AuthRepository {
    async findByEmail(tx: Tx, email: string) {
        for (const a of tx.tables.account.values()) {
            if (a.email === email) return this.toAccount(a);
        }
        return null;
    }

    async findById(tx: Tx, id: string) {
        const a = tx.tables.account.get(id);
        return a ? this.toAccount(a) : null;
    }

    /**
     * The account's active memberships, by tenant name.
     * shortcut: sign-in uses the first; add a tenant picker (docs/backend.md › Auth › Several tenants) when an
     * account can belong to more than one.
     */
    async findMemberships(tx: Tx, accountId: string) {
        return [...tx.tables.membership.values()]
            .filter((m) => m.accountId === accountId && m.status === 'active')
            .map((m) => ({ tenantId: m.tenantId, tenantName: tx.tables.tenant.get(m.tenantId)?.name ?? '' }))
            .sort((a, b) => a.tenantName.localeCompare(b.tenantName));
    }

    /** One more wrong password; locks the account at `max`. Null when it is already locked. */
    async recordFailedLogin(tx: Tx, id: string, max: number, lockMinutes: number) {
        const a = tx.tables.account.get(id);
        if (!a || (a.lockedUntil && a.lockedUntil > new Date())) return null;
        a.failedLoginCount += 1;
        if (a.failedLoginCount >= max) a.lockedUntil = new Date(Date.now() + lockMinutes * 60_000);
        a.updatedAt = new Date();
        return { failedLoginCount: a.failedLoginCount };
    }

    /** False when the account got locked meanwhile (a parallel wrong password). */
    async recordSuccessfulLogin(tx: Tx, id: string): Promise<boolean> {
        const a = tx.tables.account.get(id);
        if (!a || (a.lockedUntil && a.lockedUntil > new Date())) return false;
        a.failedLoginCount = 0;
        a.lockedUntil = null;
        a.lastActiveAt = new Date();
        a.updatedAt = new Date();
        return true;
    }

    private toAccount(a: {
        id: string;
        email: string;
        passwordHash: string;
        status: 'active' | 'disabled';
        lockedUntil: Date | null;
    }) {
        return { id: a.id, email: a.email, passwordHash: a.passwordHash, status: a.status, lockedUntil: a.lockedUntil };
    }
}
