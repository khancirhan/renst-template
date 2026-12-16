import { Injectable } from '@nestjs/common';
import { AppError } from '@repo/nest-common';
import type { ItemListItemDto, ItemListQueryDto, ItemListResponseDto, ItemWriteDto } from '@repo/web-schemas';
import type { CurrentContext } from '@/auth/types/current-context';
import { Database } from '@/database/database';
import { isUniqueViolation } from '@/database/unique-violation';
import { ItemMapper } from '../mappers/item.mapper';
import { ITEM_NAME_UNIQUE, ItemRepository } from '../repositories/item.repository';

const NOT_FOUND = 'Item not found.';

/** Orchestration and rules. Contract: packages/web-schemas/src/item/item-schemas.ts. */
@Injectable()
export class ItemService {
    constructor(
        private readonly database: Database,
        private readonly itemRepository: ItemRepository,
        private readonly itemMapper: ItemMapper,
    ) {}

    getAll(ctx: CurrentContext, query: ItemListQueryDto): Promise<ItemListResponseDto> {
        return this.database.withTenantContext(ctx, async (tx) => {
            // In sequence, never Promise.all: one transaction is one connection.
            const rows = await this.itemRepository.findPage(tx, ctx.tenantId, query);
            const count = await this.itemRepository.count(tx, ctx.tenantId, query.q);
            return this.itemMapper.toList(rows, count);
        });
    }

    async create(ctx: CurrentContext, dto: ItemWriteDto): Promise<ItemListItemDto> {
        try {
            return await this.database.withTenantContext(ctx, async (tx) => {
                const row = await this.itemRepository.insert(tx, {
                    tenantId: ctx.tenantId,
                    name: dto.name,
                    status: dto.status,
                    createdBy: ctx.accountId,
                });
                return this.itemMapper.toListItem(row);
            });
        } catch (error) {
            // Caught outside the transaction: in Postgres it is already aborted.
            if (isUniqueViolation(error, ITEM_NAME_UNIQUE)) throw this.duplicateNameError(dto.name);
            throw error;
        }
    }

    async update(ctx: CurrentContext, id: string, dto: ItemWriteDto): Promise<ItemListItemDto> {
        try {
            return await this.database.withTenantContext(ctx, async (tx) => {
                const row = await this.itemRepository.update(tx, ctx.tenantId, id, {
                    name: dto.name,
                    status: dto.status,
                    updatedBy: ctx.accountId,
                });
                if (!row) throw AppError.notFound(NOT_FOUND);
                return this.itemMapper.toListItem(row);
            });
        } catch (error) {
            if (isUniqueViolation(error, ITEM_NAME_UNIQUE)) throw this.duplicateNameError(dto.name);
            throw error;
        }
    }

    delete(ctx: CurrentContext, id: string): Promise<void> {
        return this.database.withTenantContext(ctx, async (tx) => {
            const item = await this.itemRepository.findById(tx, ctx.tenantId, id);
            if (!item) throw AppError.notFound(NOT_FOUND);
            // A rule that blocks a write is a 409, with copy that says what to do instead.
            if (item.status === 'active')
                throw AppError.conflict(`${item.name} is active. Turn it off before deleting it.`);
            if (!(await this.itemRepository.softDelete(tx, ctx.tenantId, id, ctx.accountId))) {
                throw AppError.notFound(NOT_FOUND);
            }
        });
    }

    private duplicateNameError(name: string): AppError {
        return AppError.unprocessable('Validation failed', { name: `“${name}” is already in the list.` });
    }
}
