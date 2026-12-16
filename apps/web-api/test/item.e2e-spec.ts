import type { INestApplication } from '@nestjs/common';
import { type ItemListItemDto, itemListResponseSchema } from '@repo/web-schemas';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp } from './support/app';
import { accessToken, bearer, SEED_ACCOUNTS } from './support/auth';

let app: INestApplication;
let admin: string;
let member: string;
let other: string;

const api = () => request(app.getHttpServer());
const list = async (token: string, query = '') =>
    itemListResponseSchema.parse((await api().get(`/api/items${query}`).set(bearer(token))).body);
const named = async (token: string, name: string): Promise<ItemListItemDto> => {
    const found = (await list(token, '?limit=100')).items.find((i) => i.name === name);
    if (!found) throw new Error(`no item ${name}`);
    return found;
};

beforeAll(async () => {
    app = await createTestApp();
    admin = await accessToken(app, SEED_ACCOUNTS.admin);
    member = await accessToken(app, SEED_ACCOUNTS.member);
    other = await accessToken(app, SEED_ACCOUNTS.other);
});
afterAll(() => app.close());

describe('GET /items', () => {
    it("pages this tenant's items by name, with the total count", async () => {
        const page = await list(admin, '?page=2&limit=2');
        expect(page.items.map((i) => i.name)).toEqual(['Charlie', 'Delta']);
        expect(page.count).toBe(5);
    });

    it('searches by name, case-insensitive', async () => {
        const res = await list(admin, '?q=ALP');
        expect(res.items.map((i) => i.name)).toEqual(['Alpha']);
        expect(res.count).toBe(1);
    });

    it('shows another tenant only its own', async () => {
        expect((await list(other)).items.map((i) => i.name)).toEqual(['Globex only']);
    });

    it('needs a token', async () => {
        expect((await api().get('/api/items')).status).toBe(401);
    });

    it('rejects a bad query with field errors', async () => {
        const res = await api().get('/api/items?limit=1000').set(bearer(admin));
        expect(res.status).toBe(422);
        expect(res.body.fieldErrors.limit).toBeDefined();
    });
});

describe('permissions', () => {
    it('lets a member view but not write', async () => {
        expect((await api().get('/api/items').set(bearer(member))).status).toBe(200);
        const res = await api().post('/api/items').set(bearer(member)).send({ name: 'Foxtrot', status: 'active' });
        expect(res.status).toBe(403);
        expect(res.body.message).toBe('You don’t have permission to do this.');
    });
});

describe('POST /items', () => {
    it('creates an item with a v7 id', async () => {
        const res = await api().post('/api/items').set(bearer(admin)).send({ name: '  Foxtrot ', status: 'active' });
        expect(res.status).toBe(201);
        expect(res.body.name).toBe('Foxtrot');
        expect(res.body.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
    });

    it('rejects a duplicate name in any case', async () => {
        const res = await api().post('/api/items').set(bearer(admin)).send({ name: 'alpha', status: 'active' });
        expect(res.status).toBe(422);
        expect(res.body.fieldErrors.name).toBe('“alpha” is already in the list.');
    });

    it('allows a name another tenant uses', async () => {
        const res = await api().post('/api/items').set(bearer(other)).send({ name: 'Alpha', status: 'active' });
        expect(res.status).toBe(201);
    });

    it('rejects a short name', async () => {
        const res = await api().post('/api/items').set(bearer(admin)).send({ name: 'A', status: 'active' });
        expect(res.status).toBe(422);
        expect(res.body.fieldErrors.name).toBeDefined();
    });
});

describe('PATCH /items/:id', () => {
    it('renames and changes status', async () => {
        const bravo = await named(admin, 'Bravo');
        const res = await api()
            .patch(`/api/items/${bravo.id}`)
            .set(bearer(admin))
            .send({ name: 'Bravo 2', status: 'inactive' });
        expect(res.status).toBe(200);
        expect(res.body).toMatchObject({ name: 'Bravo 2', status: 'inactive' });
    });

    it('rejects a rename onto an existing name', async () => {
        const delta = await named(admin, 'Delta');
        const res = await api()
            .patch(`/api/items/${delta.id}`)
            .set(bearer(admin))
            .send({ name: 'Alpha', status: 'active' });
        expect(res.status).toBe(422);
        expect(res.body.fieldErrors.name).toBe('“Alpha” is already in the list.');
        // The failed write left nothing behind.
        expect((await named(admin, 'Delta')).name).toBe('Delta');
    });

    it('rejects an id that is not a uuid', async () => {
        const res = await api()
            .patch('/api/items/not-a-uuid')
            .set(bearer(admin))
            .send({ name: 'Delta', status: 'active' });
        expect(res.status).toBe(400);
        expect(res.body.code).toBe(400);
    });
});

describe("another tenant's rows", () => {
    it('are a 404, never a 403', async () => {
        const theirs = await named(other, 'Globex only');
        const patch = await api()
            .patch(`/api/items/${theirs.id}`)
            .set(bearer(admin))
            .send({ name: 'Mine', status: 'active' });
        expect(patch.status).toBe(404);
        expect(patch.body.message).toBe('Item not found.');
        const del = await api().delete(`/api/items/${theirs.id}`).set(bearer(admin));
        expect(del.status).toBe(404);
    });
});

describe('DELETE /items/:id', () => {
    it('is blocked while the item is active', async () => {
        const alpha = await named(admin, 'Alpha');
        const res = await api().delete(`/api/items/${alpha.id}`).set(bearer(admin));
        expect(res.status).toBe(409);
        expect(res.body.message).toBe('Alpha is active. Turn it off before deleting it.');
    });

    it('soft-deletes an inactive item, and its name is free again', async () => {
        const charlie = await named(admin, 'Charlie');
        expect((await api().delete(`/api/items/${charlie.id}`).set(bearer(admin))).status).toBe(204);
        expect((await list(admin, '?q=charlie')).count).toBe(0);
        const again = await api().post('/api/items').set(bearer(admin)).send({ name: 'Charlie', status: 'active' });
        expect(again.status).toBe(201);
    });
});
