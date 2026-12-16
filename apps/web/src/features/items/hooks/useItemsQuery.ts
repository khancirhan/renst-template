import { apiClient, keepPreviousData, useDataQuery } from '@repo/api-client';
import { type ItemListResponseDto, itemListResponseSchema } from '@repo/web-schemas';
import type { ItemListFilters } from '../types/item-types';
import { itemQueryKeys } from './itemQueryKeys';

/** `GET /items`, one page. `filters` includes `page`: each page is its own cache entry. */
export function useItemsQuery(filters: ItemListFilters) {
    return useDataQuery<ItemListResponseDto>({
        queryKey: itemQueryKeys.list(filters),
        queryFn: async () => {
            const { data } = await apiClient.get<unknown>('/items', { params: filters });
            return itemListResponseSchema.parse(data);
        },
        // Keeps the previous page on screen while the next loads, instead of blanking the table.
        placeholderData: keepPreviousData,
    });
}
