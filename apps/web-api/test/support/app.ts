import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AppModule } from '@/app.module';
import { configureApp } from '@/app.setup';

/**
 * The real app, wired like `main.ts`, with a freshly seeded database. Rate limiting is off unless a test asks
 * for it: the specs sign in far more than 10 times a minute from one IP.
 */
export async function createTestApp(opts: { throttle?: boolean } = {}): Promise<INestApplication> {
    const builder = Test.createTestingModule({ imports: [AppModule] });
    if (!opts.throttle) builder.overrideGuard(ThrottlerGuard).useValue({ canActivate: () => true });
    const app = (await builder.compile()).createNestApplication();
    configureApp(app);
    await app.init();
    return app;
}
