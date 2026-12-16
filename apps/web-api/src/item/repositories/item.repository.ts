import { Injectable } from '@nestjs/common';
import { uuidv7 } from '@/common/utils/uuid';
import type { Tx } from '@/database/database';
import type { ItemRecord } from '@/database/records';
import { UniqueViolation } from '@/database/unique-violation';

export const ITEM_NAME_UNIQUE = 'item_tenant_name_uq';

/**
 * The only layer that knows how items are stored. Every method takes `tx` first, filters `tenantId`
 * explicitly, ignores soft-deleted rows, and returns plain camelCase objects with timestamps as ISO strings.
 *
 * shortcut: in-memory. With Drizzle these become `tx.select(...).from(item).where(...)`; with Mongoose,
 * `ItemModel.find(...).session(tx)`. The method names and return shapes stay the same (docs/database.md).
 */
@Injectable()
export class ItemRepository {
    /** One page, ordered by name. */
    async findPage(tx: Tx, tenantId: string, { page, limit, q }: { page: number; limit: number; q?: string }) {
        return this.live(tx, tenantId, q)
            .sort((a, b) => a.name.localeCompare(b.name))
            .slice((page - 1) * limit, page * limit)
            .map((r) => this.select(r));
    }

    /** Every match, for the list's `count`. */
    async count(tx: Tx, tenantId: string, q?: string): Promise<number> {
        return this.live(tx, tenantId, q).length;
    }

    async findById(tx: Tx, tenantId: string, id: string) {
        const r = tx.tables.item.get(id);
        return r && r.tenantId === tenantId && !r.deletedAt ? this.select(r) : null;
    }

    /** Throws `UniqueViolation(ITEM_NAME_UNIQUE)` when the name is taken. */
    async insert(tx: Tx, values: Pick<ItemRecord, 'tenantId' | 'name' | 'status' | 'createdBy'>) {
        this.assertNameFree(tx, values.tenantId, values.name);
        const now = new Date();
        const row: ItemRecord = {
            id: uuidv7(),
            ...values,
            createdAt: now,
            updatedAt: now,
            updatedBy: values.createdBy,
            deletedAt: null,
        };
        tx.tables.item.set(row.id, row);
        return this.select(row);
    }

    /** Null when no live item has this id in this tenant. Throws `UniqueViolation` when the name is taken. */
    async update(tx: Tx, tenantId: string, id: string, values: Pick<ItemRecord, 'name' | 'status' | 'updatedBy'>) {
        const r = tx.tables.item.get(id);
        if (!r || r.tenantId !== tenantId || r.deletedAt) return null;
        this.assertNameFree(tx, tenantId, values.name, id);
        Object.assign(r, values, { updatedAt: new Date() });
        return this.select(r);
    }

    async softDelete(tx: Tx, tenantId: string, id: string, accountId: string): Promise<boolean> {
        const r = tx.tables.item.get(id);
        if (!r || r.tenantId !== tenantId || r.deletedAt) return false;
        const now = new Date();
        Object.assign(r, { deletedAt: now, updatedAt: now, updatedBy: accountId });
        return true;
    }

    private live(tx: Tx, tenantId: string, q?: string): ItemRecord[] {
        const needle = q?.toLowerCase();
        return [...tx.tables.item.values()].filter(
            (r) => r.tenantId === tenantId && !r.deletedAt && (!needle || r.name.toLowerCase().includes(needle)),
        );
    }

    /** What a real database's unique index (tenant, lower(name)) where deleted_at is null would enforce. */
    private assertNameFree(tx: Tx, tenantId: string, name: string, exceptId?: string): void {
        const lower = name.toLowerCase();
        if (this.live(tx, tenantId).some((r) => r.id !== exceptId && r.name.toLowerCase() === lower)) {
            throw new UniqueViolation(ITEM_NAME_UNIQUE);
        }
    }

    /** The columns callers may see: a `select` list, never the whole record. */
    private select(r: ItemRecord) {
        return { id: r.id, name: r.name, status: r.status, updatedAt: r.updatedAt.toISOString() };
    }
}

export type ItemRow = Awaited<ReturnType<ItemRepository['findPage']>>[number];
