import { type SessionDto, sessionSchema } from '@repo/web-schemas';

/**
 * The accounts `apps/web-api/src/database/seed.ts` seeds, for signing in against MSW: same emails, same
 * password, same roles. Remove keys from a role to check a screen's gating (docs/frontend.md rule 7).
 */
export const MOCK_PASSWORD = 'password123';

/** Every key in apps/web-api/src/auth/constants/permissions.ts: what Admin holds. */
export const ALL_PERMISSIONS = ['items.view', 'items.add', 'items.edit', 'items.delete'];

export const ACME_ID = '019a6c00-0000-7000-8000-000000000001';
export const GLOBEX_ID = '019a6c00-0000-7000-8000-000000000002';

const tenants = {
    [ACME_ID]: { id: ACME_ID, name: 'Acme', timezone: 'UTC' },
    [GLOBEX_ID]: { id: GLOBEX_ID, name: 'Globex', timezone: 'UTC' },
};

export interface MockAccount {
    id: string;
    name: string;
    email: string;
    tenantId: string;
    role: { key: string; label: string };
    permissions: string[];
    /** Wrong passwords in a row; 5 locks the account until `resetSessionMock()`. */
    failedLogins: number;
}

export const accountsMock: MockAccount[] = [
    {
        id: 'acc_admin',
        name: 'Ada Admin',
        email: 'admin@example.com',
        tenantId: ACME_ID,
        role: { key: 'admin', label: 'Admin' },
        permissions: ALL_PERMISSIONS,
        failedLogins: 0,
    },
    {
        id: 'acc_member',
        name: 'Max Member',
        email: 'member@example.com',
        tenantId: ACME_ID,
        role: { key: 'member', label: 'Member' },
        permissions: ['items.view'],
        failedLogins: 0,
    },
    {
        id: 'acc_other',
        name: 'Olu Other',
        email: 'other@example.com',
        tenantId: GLOBEX_ID,
        role: { key: 'admin', label: 'Admin' },
        permissions: ALL_PERMISSIONS,
        failedLogins: 0,
    },
];

/** No failed sign-ins; `test/setup.ts` calls it after every test. */
export function resetSessionMock(): void {
    for (const account of accountsMock) account.failedLogins = 0;
}

/** `GET /me`. Parsed, so a mock that drifts from the contract fails loudly. */
export function buildSession(account: MockAccount): SessionDto {
    return sessionSchema.parse({
        account: { id: account.id, name: account.name, email: account.email },
        tenant: tenants[account.tenantId as keyof typeof tenants],
        role: account.role,
        permissions: [...account.permissions].sort(),
    } satisfies SessionDto);
}
