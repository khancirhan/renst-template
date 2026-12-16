import { Injectable } from '@nestjs/common';
import type { ItemListItemDto, ItemListResponseDto } from '@repo/web-schemas';
import type { ItemRow } from '../repositories/item.repository';

/** Rows → DTOs. Pure: no I/O, no decisions. */
@Injectable()
export class ItemMapper {
    toList(rows: ItemRow[], count: number): ItemListResponseDto {
        return { items: rows.map((row) => this.toListItem(row)), count };
    }

    toListItem(row: ItemRow): ItemListItemDto {
        return { id: row.id, name: row.name, status: row.status, updatedAt: row.updatedAt };
    }
}
