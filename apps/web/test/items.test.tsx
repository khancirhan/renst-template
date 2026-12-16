import { httpError } from '@mocks/http-error';
import { screen, waitFor, within } from '@testing-library/react';
import { http } from 'msw';
import { expect, it } from 'vitest';
import { routes } from '@/lib/routes';
import { renderApp, signIn } from './render-app';
import { server } from './server';

/** Signs in through the UI, then opens Items. */
async function openItemsAs(email: 'admin@example.com' | 'member@example.com') {
    const { user, router } = renderApp(routes.login);
    await signIn(user, email);
    await waitFor(() => expect(router.state.location.pathname).toBe(routes.items));
    await screen.findByRole('heading', { name: 'Items' });
    return { user, router };
}

// Rows are asserted inside the table: toasts repeat names.
const table = async () => within(await screen.findByRole('table'));

it("lists this tenant's items", async () => {
    await openItemsAs('admin@example.com');
    const rows = await table();
    expect(await rows.findByText('Alpha')).toBeInTheDocument();
    expect(rows.queryByText('Globex only')).not.toBeInTheDocument();
    expect(screen.getByText('5 items')).toBeInTheDocument();
});

it('searches on the server and keeps the search in the URL', async () => {
    const { user, router } = await openItemsAs('admin@example.com');
    await (await table()).findByText('Alpha');
    await user.type(screen.getByLabelText('Search items'), 'cha');
    await waitFor(() => expect(router.state.location.search).toEqual({ q: 'cha' }));
    await waitFor(async () => expect((await table()).queryByText('Alpha')).not.toBeInTheDocument());
    expect((await table()).getByText('Charlie')).toBeInTheDocument();
});

it('moves a page past the end to the last page that has rows', async () => {
    const { router } = await openItemsAs('admin@example.com');
    await router.navigate({ to: routes.items, search: { page: 9 } });
    await waitFor(() => expect(router.state.location.search).toEqual({}));
    expect(await (await table()).findByText('Alpha')).toBeInTheDocument();
});

it('adds an item', async () => {
    const { user } = await openItemsAs('admin@example.com');
    await user.click(await screen.findByRole('button', { name: 'Add item' }));
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByLabelText(/Name/), 'Foxtrot');
    await user.click(dialog.getByRole('button', { name: 'Add item' }));
    expect(await screen.findByText('Item added')).toBeInTheDocument();
    expect(await (await table()).findByText('Foxtrot')).toBeInTheDocument();
});

it('shows a validation message once the field is left, not while typing', async () => {
    const { user } = await openItemsAs('admin@example.com');
    await user.click(await screen.findByRole('button', { name: 'Add item' }));
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByLabelText(/Name/), 'F');
    expect(dialog.queryByText('Enter at least 2 letters.')).not.toBeInTheDocument();
    await user.tab();
    expect(await dialog.findByText('Enter at least 2 letters.')).toBeInTheDocument();
});

it("shows the server's 422 under its field and keeps the dialog open", async () => {
    const { user } = await openItemsAs('admin@example.com');
    await user.click(await screen.findByRole('button', { name: 'Add item' }));
    const dialog = within(await screen.findByRole('dialog'));
    await user.type(dialog.getByLabelText(/Name/), 'alpha');
    await user.click(dialog.getByRole('button', { name: 'Add item' }));
    expect(await dialog.findByText('“alpha” is already in the list.')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
});

it('deletes an inactive item', async () => {
    const { user } = await openItemsAs('admin@example.com');
    await user.click(await screen.findByRole('button', { name: 'Delete Charlie' }));
    const dialog = within(await screen.findByRole('alertdialog', { name: 'Delete Charlie?' }));
    await user.click(dialog.getByRole('button', { name: 'Delete item' }));
    expect(await screen.findByText('Item deleted')).toBeInTheDocument();
    await waitFor(() => expect(within(screen.getByRole('table')).queryByText('Charlie')).toBeNull());
});

it("shows the server's 409 when an active item can't be deleted", async () => {
    const { user } = await openItemsAs('admin@example.com');
    await user.click(await screen.findByRole('button', { name: 'Delete Alpha' }));
    const dialog = within(await screen.findByRole('alertdialog'));
    await user.click(dialog.getByRole('button', { name: 'Delete item' }));
    expect(await screen.findByText('Alpha is active. Turn it off before deleting it.')).toBeInTheDocument();
});

it('shows a retry state when the list fails to load', async () => {
    server.use(http.get('/api/items', () => httpError(500, 'Internal server error')));
    await openItemsAs('admin@example.com');
    expect(await screen.findByText('Couldn’t load items')).toBeInTheDocument();
});

it('gives a view-only role no write controls', async () => {
    await openItemsAs('member@example.com');
    expect(await (await table()).findByText('Alpha')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add item' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Edit Alpha' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete Alpha' })).not.toBeInTheDocument();
});
