import type { INestApplication } from '@nestjs/common';
import { CLIENT_VERSION } from '@repo/web-schemas';
import request from 'supertest';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { uuidv7 } from '@/common/utils/uuid';
import { createTestApp } from './support/app';

let app: INestApplication;

beforeAll(async () => {
    app = await createTestApp();
});
afterAll(() => app.close());

it('answers /api/health without a token', async () => {
    const res = await request(app.getHttpServer()).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
});

it('says which web build it needs on every response, errors included', async () => {
    for (const path of ['/api/health', '/api/nope']) {
        const res = await request(app.getHttpServer()).get(path);
        expect(res.headers['x-min-client-version']).toBe(String(CLIENT_VERSION));
    }
});

it('wraps an unknown route in the error envelope', async () => {
    const res = await request(app.getHttpServer()).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.code).toBe(404);
    expect(typeof res.body.message).toBe('string');
});

it('makes time-ordered v7 ids', () => {
    const a = uuidv7(1_000);
    const b = uuidv7(2_000);
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(a < b).toBe(true);
});
