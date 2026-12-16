import { apiClient, setAccessToken, useDataMutation } from '@repo/api-client';
import { authTokenResponseSchema, type LoginRequestDto } from '@repo/web-schemas';

/** `POST /auth/login`: checks the password, sets the refresh cookie and keeps the access token in memory. */
export function useLoginMutation() {
    return useDataMutation<void, LoginRequestDto>({
        mutationFn: async (body) => {
            const { data } = await apiClient.post<unknown>('/auth/login', body);
            setAccessToken(authTokenResponseSchema.parse(data).accessToken);
        },
    });
}
