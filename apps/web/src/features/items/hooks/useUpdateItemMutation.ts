import { apiClient, isNotFound, isValidationError, useDataMutation, useQueryClient } from '@repo/api-client';
import { type ItemListItemDto, type ItemWriteDto, itemListItemSchema } from '@repo/web-schemas';
import { itemQueryKeys } from './itemQueryKeys';

/** One hook for every row: the id travels with the variables. PATCH sends the whole body. */
export function useUpdateItemMutation() {
    const queryClient = useQueryClient();

    return useDataMutation<ItemListItemDto, { id: string; body: ItemWriteDto }>({
        mutationFn: async ({ id, body }) => {
            const { data } = await apiClient.patch<unknown>(`/items/${id}`, body);
            return itemListItemSchema.parse(data);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() }),
        // The row on screen was stale (renamed or deleted elsewhere): refetch so it shows the truth.
        onError: (error) => {
            if (isValidationError(error) || isNotFound(error)) {
                void queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() });
            }
        },
    });
}
