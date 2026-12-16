import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { expect } from 'vitest';
import { SEED_ACCOUNTS, SEED_PASSWORD } from '@/database/seed';

export { SEED_ACCOUNTS };

/**
 * The `app_refresh=<value>` pair from a response. Sent back as a `Cookie:` header by hand: the cookie is
 * `Secure`, so supertest's jar (`request.agent()`) won't resend it over plain HTTP.
 */
export function refreshCookie(res: request.Response): string {
    const header = res.headers['set-cookie'];
    const pair = (Array.isArray(header) ? header : [header]).find((c) => c?.startsWith('app_refresh='));
    if (!pair) throw new Error('no app_refresh cookie in the response');
    return pair.split(';')[0] as string;
}

export async function login(app: INestApplication, email: string, password = SEED_PASSWORD) {
    const res = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password });
    expect(res.status).toBe(200);
    return { accessToken: res.body.accessToken as string, cookie: refreshCookie(res) };
}

export async function accessToken(app: INestApplication, email: string): Promise<string> {
    return (await login(app, email)).accessToken;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
