import type { INestApplication } from '@nestjs/common';
import { AllExceptionsFilter } from '@repo/nest-common';
import { CLIENT_VERSION } from '@repo/web-schemas';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';

/**
 * Shared by `main.ts` and the e2e tests so both boot the same app.
 * `setGlobalPrefix('api')` matches the client's same-origin `/api/*` calls: the web app's Vite dev server and
 * the production proxy forward `/api` here without rewriting the path, so no CORS setup is needed.
 */
export function configureApp(app: INestApplication): void {
    app.setGlobalPrefix('api');
    // Behind a reverse proxy the socket is always a private hop. Trust only those hops' X-Forwarded-For, so each
    // client gets its own rate limit (the proxy must replace, not append to, any X-Forwarded-For the client sends).
    app.getHttpAdapter().getInstance().set('trust proxy', 'loopback, linklocal, uniquelocal');
    app.use(helmet());
    app.use(cookieParser()); // reads the refresh cookie (src/auth)
    app.useGlobalFilters(new AllExceptionsFilter());
    // Every response, errors included, says which web build it needs at least (see CLIENT_VERSION).
    app.use((_req: Request, res: Response, next: NextFunction) => {
        res.setHeader('X-Min-Client-Version', String(CLIENT_VERSION));
        next();
    });
}
