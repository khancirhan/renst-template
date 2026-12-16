import type { ItemListItemDto, ItemListQueryDto } from '@repo/web-schemas';

/** DTOs re-exported under UI names, never copied. */
export type Item = ItemListItemDto;
export type ItemListFilters = Pick<ItemListQueryDto, 'page' | 'limit' | 'q'>;
