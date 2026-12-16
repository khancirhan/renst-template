// Both must precede every other import: `load-env` populates `process.env` before anything reads it at
// import time, and `reflect-metadata` installs the registry Nest's DI reads `design:paramtypes` from.
import '@/common/load-env';
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { configureApp } from '@/app.setup';
import { env } from '@/common/env';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    configureApp(app);
    app.enableShutdownHooks();

    await app.listen(env.port);
}

void bootstrap();
