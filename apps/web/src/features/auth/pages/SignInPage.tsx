import { useRouter, useSearch } from '@tanstack/react-router';
import { routes } from '@/lib/routes';
import { SignInForm } from '../components/SignInForm';

/** No self sign-up: accounts are created by an admin. */
export function SignInPage() {
    const { signedOut } = useSearch({ from: routes.login });
    const router = useRouter();

    return (
        <main className="flex min-h-svh items-center justify-center bg-surface px-4 py-10">
            <div className="flex w-full max-w-[400px] flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="m-0 text-title font-bold text-fg">Welcome back</h1>
                    <span className="text-body text-fg-muted">Sign in with your account.</span>
                </div>
                <SignInForm signedOut={signedOut === true} onSignedIn={() => router.navigate({ to: '/' })} />
            </div>
        </main>
    );
}
