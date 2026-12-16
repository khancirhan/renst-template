import { Spinner } from '@repo/ui';

/** Shown while the access route resolves the session. */
export function AppPending() {
    return (
        <div className="flex min-h-screen items-center justify-center">
            <Spinner size={32} label="Loading" className="text-primary" />
        </div>
    );
}
