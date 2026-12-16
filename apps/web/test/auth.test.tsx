import { screen, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import { routes } from '@/lib/routes';
import { renderApp, signIn } from './render-app';

it('sends a signed-out visitor to sign-in', async () => {
    const { router } = renderApp(routes.items);
    await waitFor(() => expect(router.state.location.pathname).toBe(routes.login));
});

it('signs in and lands on the app', async () => {
    const { user, router } = renderApp(routes.login);
    await signIn(user, 'admin@example.com');
    await waitFor(() => expect(router.state.location.pathname).toBe(routes.items));
    expect(await screen.findByText('Ada Admin')).toBeInTheDocument();
});

it("shows the server's message on a wrong password", async () => {
    const { user } = renderApp(routes.login);
    await signIn(user, 'admin@example.com', 'wrong');
    expect(
        await screen.findByText(
            'That email and password don’t match. 4 tries left before the account locks for 15 minutes.',
        ),
    ).toBeInTheDocument();
});

it('checks the form before sending it', async () => {
    const { user } = renderApp(routes.login);
    await user.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter your email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
});

it('signs out', async () => {
    const { user, router } = renderApp(routes.login);
    await signIn(user, 'admin@example.com');
    await user.click(await screen.findByText('Ada Admin'));
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(routes.login));
    expect(await screen.findByText('You’ve signed out.')).toBeInTheDocument();
});
