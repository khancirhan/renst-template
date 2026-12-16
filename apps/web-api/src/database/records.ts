/**
 * The stored shape of every table (or collection): the in-memory stand-in for a Drizzle `schema/` folder or a
 * set of Mongoose schemas. Conventions every record follows (docs/database.md › Conventions):
 *
 * - `id` is a UUIDv7 made in code (`uuidv7()`), never by the database.
 * - Tenant-owned records carry `tenantId`, and every query filters on it.
 * - `createdAt` / `updatedAt` on everything; `createdBy` / `updatedBy` on what a person edits.
 * - `deletedAt` = soft delete on master data. Uniqueness only counts live rows.
 * - Closed vocabularies are string unions (a CHECK constraint / an enum validator in a real database).
 *
 * Only repositories read these types. Everything above a repository sees the camelCase objects a repository
 * returns, never a record.
 */

export interface TenantRecord {
    id: string;
    name: string;
    /** IANA zone: "today" for everyone in this tenant. */
    timezone: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface RoleRecord {
    id: string;
    tenantId: string;
    /** Stable code key (`admin`); `label` is what people read. */
    key: string;
    label: string;
    /** `<resource>.<action>` keys from `PERMISSIONS`. */
    permissions: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface AccountRecord {
    id: string;
    /** Stored lower-cased and trimmed; unique. */
    email: string;
    name: string;
    /** argon2id. */
    passwordHash: string;
    status: 'active' | 'disabled';
    failedLoginCount: number;
    lockedUntil: Date | null;
    lastActiveAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

/** An account's place in a tenant: which role it holds there. One live membership per account and tenant. */
export interface MembershipRecord {
    id: string;
    tenantId: string;
    accountId: string;
    roleId: string;
    status: 'active' | 'suspended';
    createdAt: Date;
    updatedAt: Date;
}

/** The worked example's table. Unique: (`tenantId`, lower(`name`)) among live rows (`item_tenant_name_uq`). */
export interface ItemRecord {
    id: string;
    tenantId: string;
    name: string;
    status: 'active' | 'inactive';
    createdAt: Date;
    createdBy: string;
    updatedAt: Date;
    updatedBy: string;
    deletedAt: Date | null;
}

export interface Tables {
    tenant: Map<string, TenantRecord>;
    role: Map<string, RoleRecord>;
    account: Map<string, AccountRecord>;
    membership: Map<string, MembershipRecord>;
    item: Map<string, ItemRecord>;
}
