import { createQueryClient } from '@repo/api-client';

/** The app's one query client: mounted by `AppProviders` and handed to route `beforeLoad`s as router context. */
export const queryClient = createQueryClient();
