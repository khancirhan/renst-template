import { apiClient, isValidationError, useDataMutation, useQueryClient } from '@repo/api-client';
import { type ItemListItemDto, type ItemWriteDto, itemListItemSchema } from '@repo/web-schemas';
import { itemQueryKeys } from './itemQueryKeys';

export function useCreateItemMutation() {
    const queryClient = useQueryClient();

    return useDataMutation<ItemListItemDto, ItemWriteDto>({
        mutationFn: async (body) => {
            const { data } = await apiClient.post<unknown>('/items', body);
            return itemListItemSchema.parse(data);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() }),
        // A 422 can mean someone else just took that name: refetch so the list shows it.
        onError: (error) => {
            if (isValidationError(error)) void queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() });
        },
    });
}
