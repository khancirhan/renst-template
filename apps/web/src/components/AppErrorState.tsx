import { toApiError } from '@repo/api-client';
import { ErrorState } from '@repo/ui';
import { type ErrorComponentProps, useRouter } from '@tanstack/react-router';

/** Router-wide error fallback. Feature pages render their own; this catches the rest. */
export function AppErrorState({ error }: ErrorComponentProps) {
    const router = useRouter();
    return (
        <div className="flex min-h-dvh items-center justify-center p-6">
            <ErrorState
                className="max-w-md"
                description={toApiError(error).message}
                onRetry={() => router.invalidate()}
            />
        </div>
    );
}
