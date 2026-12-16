import { apiClient, clearAccessToken, useDataMutation, useQueryClient } from '@repo/api-client';
import { useRouter } from '@tanstack/react-router';
import { routes } from '@/lib/routes';
import { clearSession } from './session-store';

/**
 * `POST /auth/logout` clears the refresh cookie; then this tab forgets the token, the session and
 * every cached query. Signs out locally even when the request fails: the person asked to leave.
 */
export function useLogoutMutation() {
    const queryClient = useQueryClient();
    const router = useRouter();

    return useDataMutation<void, void>({
        mutationFn: async () => {
            await apiClient.post('/auth/logout').catch(() => undefined);
        },
        onSettled: async () => {
            clearAccessToken();
            clearSession();
            queryClient.clear();
            await router.navigate({ to: routes.login, search: { signedOut: true }, replace: true });
        },
    });
}
