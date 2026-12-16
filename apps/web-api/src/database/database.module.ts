import { Global, Module } from '@nestjs/common';
import { Database, STORE, type Tx } from './database';
import { seed } from './seed';

/** The in-memory store holds demo accounts with a published password and forgets everything on restart. */
async function createStore(): Promise<Tx> {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('The in-memory store is for development only. Replace it first (docs/database.md).');
    }
    return { tables: await seed() };
}

/**
 * Global: every module's services inject `Database` without importing this module.
 * shortcut: the store is seeded in memory on boot; a real database is migrated and seeded by its own
 * scripts instead (docs/database.md).
 */
@Global()
@Module({
    providers: [{ provide: STORE, useFactory: createStore }, Database],
    exports: [Database],
})
export class DatabaseModule {}
