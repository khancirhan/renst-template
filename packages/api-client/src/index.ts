// Re-exported so features never add @tanstack/react-query as a direct dependency.
export {
    type InfiniteData,
    keepPreviousData,
    onlineManager,
    type QueryClient,
    useInfiniteQuery,
    useIsMutating,
    useQueryClient,
} from '@tanstack/react-query';
export { ApiProvider } from './components/ApiProvider';
export { useDataMutation } from './hooks/useDataMutation';
export { type UseDataQueryResult, useDataQuery } from './hooks/useDataQuery';
export { clearAccessToken, getAccessToken, setAccessToken } from './lib/access-token';
export { type ApiClientConfig, apiClient, configureApiClient } from './lib/api-client';
export {
    ApiError,
    isConflict,
    isForbidden,
    isNetworkError,
    isNotFound,
    isServerError,
    isUnauthorized,
    isValidationError,
    toApiError,
} from './lib/error';
export { createQueryClient } from './lib/query-client';
