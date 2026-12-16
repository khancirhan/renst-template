import { type ItemListItemDto, itemListQuerySchema, itemWriteSchema, loginRequestSchema } from '@repo/web-schemas';
import { HttpResponse, http } from 'msw';
import { httpError, toHttpError } from './http-error';
import { itemsMock } from './items-mock';
import { accountsMock, buildSession, MOCK_PASSWORD, type MockAccount } from './session-mock';

/**
 * A fake API that keeps the contract: same paths, same schemas parsing bodies and queries, same status codes,
 * same copy as `apps/web-api`. The web app runs and is tested against it with no API. Kept, not deleted, when the
 * real endpoint lands; change both together after that (docs/frontend.md › A new feature, in order).
 */

const NO_MATCH = 'That email and password don’t match.';
const LOCKED = 'Too many tries. This account is locked for 15 minutes.';
const FORBIDDEN = 'You don’t have permission to do this.';
const ITEM_NOT_FOUND = 'Item not found.';

// The refresh cookie, kept where a page reload keeps it (the real one is httpOnly; nothing else reads this).
const REFRESH_KEY = 'mock.refresh';
let refreshFallback: string | null = null; // localStorage blocked: lasts until reload
function readRefresh(): MockAccount | undefined {
    let id = refreshFallback;
    try {
        id = localStorage.getItem(REFRESH_KEY) ?? refreshFallback;
    } catch {}
    return accountsMock.find((a) => a.id === id);
}
function writeRefresh(accountId: string | null): void {
    refreshFallback = accountId;
    try {
        if (accountId) localStorage.setItem(REFRESH_KEY, accountId);
        else localStorage.removeItem(REFRESH_KEY);
    } catch {}
}

const accessToken = (account: MockAccount) => `mock.${account.id}`;

/** What the API's `JwtAuthGuard` + `PermissionsGuard` resolve: the caller, or the error response. */
function guard(request: Request, permission?: string) {
    const accountId = request.headers.get('authorization')?.replace('Bearer mock.', '');
    const account = accountsMock.find((a) => a.id === accountId);
    if (!account) return { error: httpError(401, 'Unauthorized') } as const;
    if (permission && !account.permissions.includes(permission)) return { error: httpError(403, FORBIDDEN) } as const;
    return { account, tenantId: account.tenantId } as const;
}

/** The contract's duplicate rule: case-insensitive, trimmed, ignoring the row being edited. */
function duplicateName(list: ItemListItemDto[], name: string, exceptId?: string) {
    const lower = name.toLowerCase();
    if (!list.some((i) => i.id !== exceptId && i.name.toLowerCase() === lower)) return null;
    return httpError(422, 'Validation failed', { name: `“${name}” is already in the list.` });
}

export const handlers = [
    // --- auth (apps/web-api/src/auth) ---
    http.post('/api/auth/login', async ({ request }) => {
        const parsed = loginRequestSchema.safeParse(await request.json());
        if (!parsed.success) return toHttpError(parsed.error);
        const account = accountsMock.find((a) => a.email === parsed.data.email);
        if (!account) return httpError(401, NO_MATCH);
        if (account.failedLogins >= 5) return httpError(401, LOCKED);
        if (parsed.data.password !== MOCK_PASSWORD) {
            account.failedLogins++;
            const left = 5 - account.failedLogins;
            if (left <= 0) return httpError(401, LOCKED);
            return httpError(
                401,
                `${NO_MATCH} ${left} ${left === 1 ? 'try' : 'tries'} left before the account locks for 15 minutes.`,
            );
        }
        account.failedLogins = 0;
        writeRefresh(account.id);
        return HttpResponse.json({ accessToken: accessToken(account) });
    }),
    http.post('/api/auth/refresh', () => {
        const account = readRefresh();
        if (!account) return httpError(401, 'Unauthorized');
        return HttpResponse.json({ accessToken: accessToken(account) });
    }),
    http.post('/api/auth/logout', () => {
        writeRefresh(null);
        return new HttpResponse(null, { status: 204 });
    }),
    http.get('/api/me', ({ request }) => {
        const ctx = guard(request);
        if ('error' in ctx) return ctx.error;
        return HttpResponse.json(buildSession(ctx.account));
    }),

    // --- items (apps/web-api/src/item) ---
    http.get('/api/items', ({ request }) => {
        const ctx = guard(request, 'items.view');
        if ('error' in ctx) return ctx.error;
        const parsed = itemListQuerySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
        if (!parsed.success) return toHttpError(parsed.error);
        const { page, limit, q } = parsed.data;
        const matches = (itemsMock[ctx.tenantId] ?? [])
            .filter((i) => !q || i.name.toLowerCase().includes(q.toLowerCase()))
            .sort((a, b) => a.name.localeCompare(b.name));
        return HttpResponse.json({ items: matches.slice((page - 1) * limit, page * limit), count: matches.length });
    }),
    http.post('/api/items', async ({ request }) => {
        const ctx = guard(request, 'items.add');
        if ('error' in ctx) return ctx.error;
        const parsed = itemWriteSchema.safeParse(await request.json());
        if (!parsed.success) return toHttpError(parsed.error);
        itemsMock[ctx.tenantId] ??= [];
        const list = itemsMock[ctx.tenantId] ?? [];
        const duplicate = duplicateName(list, parsed.data.name);
        if (duplicate) return duplicate;
        const created: ItemListItemDto = {
            id: `itm_${crypto.randomUUID()}`,
            ...parsed.data,
            updatedAt: new Date().toISOString(),
        };
        list.push(created);
        return HttpResponse.json(created, { status: 201 });
    }),
    http.patch('/api/items/:id', async ({ params, request }) => {
        const ctx = guard(request, 'items.edit');
        if ('error' in ctx) return ctx.error;
        const list = itemsMock[ctx.tenantId] ?? [];
        const row = list.find((i) => i.id === params.id);
        if (!row) return httpError(404, ITEM_NOT_FOUND);
        const parsed = itemWriteSchema.safeParse(await request.json());
        if (!parsed.success) return toHttpError(parsed.error);
        const duplicate = duplicateName(list, parsed.data.name, row.id);
        if (duplicate) return duplicate;
        Object.assign(row, parsed.data, { updatedAt: new Date().toISOString() });
        return HttpResponse.json(row);
    }),
    http.delete('/api/items/:id', ({ params, request }) => {
        const ctx = guard(request, 'items.delete');
        if ('error' in ctx) return ctx.error;
        const list = itemsMock[ctx.tenantId] ?? [];
        const index = list.findIndex((i) => i.id === params.id);
        const row = list[index];
        if (!row) return httpError(404, ITEM_NOT_FOUND);
        if (row.status === 'active') return httpError(409, `${row.name} is active. Turn it off before deleting it.`);
        list.splice(index, 1);
        return new HttpResponse(null, { status: 204 });
    }),
];
