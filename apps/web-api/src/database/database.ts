import { Inject, Injectable } from '@nestjs/common';
import type { Tables } from './records';

export const STORE = Symbol('STORE');

/** What a repository receives as its first argument. Only repositories look inside it. */
export interface Tx {
    tables: Tables;
}

/** Who a tenant-scoped transaction runs for. Both values come only from the verified access token. */
export interface TenantContext {
    tenantId: string;
    accountId: string;
}

/**
 * The one way a service reaches storage. Services never import a driver, an ORM or a record type: they open
 * a transaction here and hand `tx` to repositories. Swapping the database (docs/database.md) rewrites this
 * class, the records and the repositories; services, mappers and controllers don't change.
 *
 * shortcut: an in-memory store (lost on restart, one process only). Replace it with Drizzle or Mongoose per
 * docs/database.md before anything real is stored.
 */
@Injectable()
export class Database {
    constructor(@Inject(STORE) private readonly store: Tx) {}

    /**
     * Every read and write of tenant-owned data runs inside this. With Postgres it also sets the tenant for
     * row-level security (`set local app.tenant_id`), which is a backstop: repositories still filter
     * `tenantId` explicitly in every query.
     */
    withTenantContext<T>(_ctx: TenantContext, fn: (tx: Tx) => Promise<T>): Promise<T> {
        return this.transaction(fn);
    }

    /** For work that runs before a tenant is known (sign-in). Everything else uses `withTenantContext`. */
    async transaction<T>(fn: (tx: Tx) => Promise<T>): Promise<T> {
        // All or nothing, like a real transaction: a throw puts every table back.
        // shortcut: restores the whole store, so concurrent writers can lose each other's work; fine for dev.
        const before = structuredClone(this.store.tables);
        try {
            return await fn(this.store);
        } catch (error) {
            this.store.tables = before;
            throw error;
        }
    }
}
