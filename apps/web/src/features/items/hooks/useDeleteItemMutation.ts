import { apiClient, isConflict, isNotFound, useDataMutation, useQueryClient } from '@repo/api-client';
import { itemQueryKeys } from './itemQueryKeys';

export function useDeleteItemMutation() {
    const queryClient = useQueryClient();

    return useDataMutation<void, string>({
        mutationFn: async (id) => {
            await apiClient.delete(`/items/${id}`);
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() }),
        // 409/404: the row on screen was stale (turned on, or deleted elsewhere). Refetch.
        onError: (error) => {
            if (isConflict(error) || isNotFound(error))
                void queryClient.invalidateQueries({ queryKey: itemQueryKeys.lists() });
        },
    });
}
