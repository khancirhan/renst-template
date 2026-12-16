import type { INestApplication } from '@nestjs/common';
import { sessionSchema } from '@repo/web-schemas';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTestApp } from './support/app';
import { accessToken, bearer, login, SEED_ACCOUNTS } from './support/auth';

let app: INestApplication;
const api = () => request(app.getHttpServer());

beforeAll(async () => {
    app = await createTestApp();
});
afterAll(() => app.close());

describe('POST /auth/login', () => {
    it('returns an access token and sets the refresh cookie', async () => {
        const { accessToken, cookie } = await login(app, SEED_ACCOUNTS.admin);
        expect(accessToken).toEqual(expect.any(String));
        expect(cookie).toMatch(/^app_refresh=/);
    });

    it('accepts the email in any case', async () => {
        await login(app, SEED_ACCOUNTS.admin.toUpperCase());
    });

    it('refuses a wrong password with the tries left', async () => {
        const res = await api().post('/api/auth/login').send({ email: SEED_ACCOUNTS.other, password: 'nope' });
        expect(res.status).toBe(401);
        expect(res.body.message).toBe(
            'That email and password don’t match. 4 tries left before the account locks for 15 minutes.',
        );
    });

    it('answers an unknown email like a wrong password, without the count', async () => {
        const res = await api().post('/api/auth/login').send({ email: 'nobody@example.com', password: 'nope' });
        expect(res.status).toBe(401);
        expect(res.body.message).toBe('That email and password don’t match.');
    });

    it('locks the account after 5 wrong passwords, even for the right one', async () => {
        for (let i = 0; i < 4; i++)
            await api().post('/api/auth/login').send({ email: SEED_ACCOUNTS.other, password: 'nope' });
        const res = await api().post('/api/auth/login').send({ email: SEED_ACCOUNTS.other, password: 'password123' });
        expect(res.status).toBe(401);
        expect(res.body.message).toBe('Too many tries. This account is locked for 15 minutes.');
    });

    it('rejects a malformed body with field errors', async () => {
        const res = await api().post('/api/auth/login').send({ email: '' });
        expect(res.status).toBe(422);
        expect(Object.keys(res.body.fieldErrors)).toEqual(expect.arrayContaining(['email', 'password']));
    });
});

describe('POST /auth/refresh', () => {
    it('issues a new access token from the cookie', async () => {
        const { cookie } = await login(app, SEED_ACCOUNTS.admin);
        const res = await api().post('/api/auth/refresh').set('Cookie', cookie);
        expect(res.status).toBe(200);
        expect((await api().get('/api/me').set(bearer(res.body.accessToken))).status).toBe(200);
    });

    it('is a 401 without the cookie', async () => {
        expect((await api().post('/api/auth/refresh')).status).toBe(401);
    });
});

describe('GET /me', () => {
    it("returns the account, tenant, role and the role's keys", async () => {
        const res = await api()
            .get('/api/me')
            .set(bearer(await accessToken(app, SEED_ACCOUNTS.member)));
        expect(res.status).toBe(200);
        const session = sessionSchema.parse(res.body);
        expect(session.tenant.name).toBe('Acme');
        expect(session.role.key).toBe('member');
        expect(session.permissions).toEqual(['items.view']);
    });

    it('needs a token', async () => {
        expect((await api().get('/api/me')).status).toBe(401);
    });

    it('refuses a tampered token', async () => {
        expect((await api().get('/api/me').set(bearer('not.a.token'))).status).toBe(401);
    });
});
