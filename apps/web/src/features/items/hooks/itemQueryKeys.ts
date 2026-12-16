import type { ItemListFilters } from '../types/item-types';

/** The one key factory for this feature. Only the levels it needs: add `details()` / `detail(id)` with a detail read. */
export const itemQueryKeys = {
    all: ['items'] as const,
    lists: () => [...itemQueryKeys.all, 'list'] as const,
    list: (filters: ItemListFilters) => [...itemQueryKeys.lists(), filters] as const,
};
