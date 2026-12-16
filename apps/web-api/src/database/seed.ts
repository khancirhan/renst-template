import * as argon2 from 'argon2';
import { PERMISSIONS } from '@/auth/constants/permissions';
import { uuidv7 } from '@/common/utils/uuid';
import type { AccountRecord, ItemRecord, RoleRecord, Tables, TenantRecord } from './records';

/** Dev and test sign-ins (README.md). Every account uses this password. */
export const SEED_PASSWORD = 'password123';

export const SEED_ACCOUNTS = {
    /** Admin at Acme: every permission. */
    admin: 'admin@example.com',
    /** Member at Acme: `items.view` only. */
    member: 'member@example.com',
    /** Admin at Globex: proves one tenant never sees another's rows. */
    other: 'other@example.com',
} as const;

const ACME_ITEMS: [string, ItemRecord['status']][] = [
    ['Alpha', 'active'],
    ['Bravo', 'active'],
    ['Charlie', 'inactive'],
    ['Delta', 'active'],
    ['Echo', 'inactive'],
];

/** A fresh, seeded set of tables. The API seeds on boot and every e2e spec gets its own copy. */
export async function seed(): Promise<Tables> {
    const now = new Date();
    const stamp = { createdAt: now, updatedAt: now };
    const tables: Tables = {
        tenant: new Map(),
        role: new Map(),
        account: new Map(),
        membership: new Map(),
        item: new Map(),
    };
    const passwordHash = await argon2.hash(SEED_PASSWORD, { type: argon2.argon2id });

    const addTenant = (name: string): TenantRecord => {
        const tenant = { id: uuidv7(), name, timezone: 'UTC', ...stamp };
        tables.tenant.set(tenant.id, tenant);
        return tenant;
    };
    const addRole = (tenant: TenantRecord, key: string, label: string, permissions: readonly string[]) => {
        const role: RoleRecord = {
            id: uuidv7(),
            tenantId: tenant.id,
            key,
            label,
            permissions: [...permissions],
            ...stamp,
        };
        tables.role.set(role.id, role);
        return role;
    };
    const addAccount = (email: string, name: string, tenant: TenantRecord, role: RoleRecord): AccountRecord => {
        const account: AccountRecord = {
            id: uuidv7(),
            email,
            name,
            passwordHash,
            status: 'active',
            failedLoginCount: 0,
            lockedUntil: null,
            lastActiveAt: null,
            ...stamp,
        };
        tables.account.set(account.id, account);
        const membership = {
            id: uuidv7(),
            tenantId: tenant.id,
            accountId: account.id,
            roleId: role.id,
            status: 'active' as const,
            ...stamp,
        };
        tables.membership.set(membership.id, membership);
        return account;
    };

    const acme = addTenant('Acme');
    const acmeAdmin = addRole(acme, 'admin', 'Admin', PERMISSIONS);
    const acmeMember = addRole(acme, 'member', 'Member', ['items.view']);
    const admin = addAccount(SEED_ACCOUNTS.admin, 'Ada Admin', acme, acmeAdmin);
    addAccount(SEED_ACCOUNTS.member, 'Max Member', acme, acmeMember);

    const globex = addTenant('Globex');
    const globexAdmin = addRole(globex, 'admin', 'Admin', PERMISSIONS);
    const other = addAccount(SEED_ACCOUNTS.other, 'Olu Other', globex, globexAdmin);

    const addItem = (tenant: TenantRecord, by: AccountRecord, name: string, status: ItemRecord['status']) => {
        const item: ItemRecord = {
            id: uuidv7(),
            tenantId: tenant.id,
            name,
            status,
            createdAt: now,
            createdBy: by.id,
            updatedAt: now,
            updatedBy: by.id,
            deletedAt: null,
        };
        tables.item.set(item.id, item);
    };
    for (const [name, status] of ACME_ITEMS) addItem(acme, admin, name, status);
    addItem(globex, other, 'Globex only', 'inactive');

    return tables;
}
