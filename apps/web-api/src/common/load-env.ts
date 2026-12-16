import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Side-effect module: populates `process.env` from the repo-root `.env`. Must be the *first* import in
 * `main.ts`, ahead of anything that reads `process.env` while being imported (a database client building its
 * pool at import time, say). That is also why `@nestjs/config` can't be what loads the file: `forRoot` runs
 * when the module graph is built, long after imports have resolved.
 *
 * `process.loadEnvFile` (Node 20.12+) behaves the same under webpack's watch process and `node dist/main.js`;
 * `node --env-file` is rejected inside `NODE_OPTIONS`. No dotenv: Node does this natively.
 *
 * A missing file is not an error: real deployments inject env vars and ship no `.env`. Whether what arrived
 * is *sufficient* is `env.ts`'s judgement.
 */

// From the bundle's own location (`apps/web-api/dist`), not `process.cwd()`, so it works from any directory.
// Needs `node.__dirname: false` in webpack.config.js.
const envFile = join(__dirname, '../../../.env');

if (existsSync(envFile)) process.loadEnvFile(envFile);
