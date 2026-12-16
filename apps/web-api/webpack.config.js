const { fork } = require('node:child_process');
const path = require('node:path');

// `@repo/*` are workspace source, bundled below rather than required at runtime.
const ownDependencies = new Set(
    Object.keys(require('./package.json').dependencies ?? {}).filter((name) => !name.startsWith('@repo/')),
);

const SIGKILL_GRACE_MS = 3000;

/**
 * Runs the emitted bundle in watch mode, restarting it after every rebuild.
 *
 * Stop, wait for `exit`, then start: forking the replacement before the old process is gone makes the new one
 * die with `EADDRINUSE` while the old one keeps serving stale code, so an edit only *looks* picked up.
 * SIGTERM first, SIGKILL after a grace period, so one wedged process can't stall the watcher.
 */
class RunBundlePlugin {
    constructor(entry) {
        this.entry = entry;
        this.child = null;
        /** Restarts are serialised: two quick saves must not fork two processes onto the port. Last rebuild wins. */
        this.pending = Promise.resolve();
    }

    apply(compiler) {
        compiler.hooks.afterEmit.tapPromise('RunBundlePlugin', () => {
            this.pending = this.pending.then(async () => {
                await this.stop();
                this.start();
            });
            return this.pending;
        });

        // Ctrl-C on the watcher must not leave the bundle holding the port.
        for (const signal of ['SIGINT', 'SIGTERM']) {
            process.once(signal, () => {
                this.child?.kill('SIGKILL');
                process.exit(0);
            });
        }
    }

    start() {
        this.child = fork(this.entry, [], { stdio: 'inherit' });
    }

    stop() {
        const child = this.child;
        this.child = null;
        if (!child || child.exitCode !== null || child.signalCode !== null) return Promise.resolve();

        return new Promise((resolve) => {
            const escalate = setTimeout(() => child.kill('SIGKILL'), SIGKILL_GRACE_MS);
            child.once('exit', () => {
                clearTimeout(escalate);
                resolve();
            });
            child.kill('SIGTERM');
        });
    }
}

/**
 * Why webpack + swc-loader: Nest's DI needs `emitDecoratorMetadata`, which esbuild doesn't implement (every
 * injected dependency arrives `undefined`), and TypeScript 7 ships only the `tsc` executable, not the compiler
 * API that ts-loader, ts-node and @nestjs/cli read. SWC has its own parser and emits the metadata.
 *
 * Why a bundler at all: `@repo/*` packages ship raw TypeScript with no build step, so a non-bundling compiler
 * would leave `require('@repo/web-schemas')` pointing at `./src/index.ts`, which Node can't run. Bundling them
 * is what Vite does for apps/web, so packages never need a build step.
 */
module.exports = (_env, argv) => {
    const isWatch = Boolean(argv.watch);

    return {
        mode: argv.mode ?? 'development',
        target: 'node',
        entry: './src/main.ts',
        devtool: 'source-map',
        externals: [
            /**
             * Externalise exactly this app's own declared dependencies and bundle everything else. Under pnpm's
             * strict layout only what this app declares resolves from `dist/` at runtime; anything reached through
             * a workspace package must be inlined. (`webpack-node-externals` scans node_modules and gets this wrong.)
             */
            ({ request }, callback) => {
                if (!request) return callback();
                if (request.startsWith('.') || path.isAbsolute(request)) return callback();

                const packageName = request.startsWith('@')
                    ? request.split('/').slice(0, 2).join('/')
                    : request.split('/')[0];

                if (ownDependencies.has(packageName)) return callback(null, `commonjs ${request}`);
                return callback();
            },
        ],
        module: {
            rules: [
                {
                    test: /\.ts$/,
                    exclude: /node_modules/,
                    use: {
                        loader: 'swc-loader',
                        options: {
                            jsc: {
                                parser: { syntax: 'typescript', decorators: true },
                                transform: { legacyDecorator: true, decoratorMetadata: true },
                                target: 'es2022',
                                keepClassNames: true,
                            },
                            module: { type: 'commonjs' },
                        },
                    },
                },
            ],
        },
        resolve: {
            extensions: ['.ts', '.js'],
            // Runtime half of `paths` in tsconfig.json: TS only type-checks the mapping.
            alias: { '@': path.resolve(__dirname, 'src') },
            // pnpm symlinks workspace packages to ../../packages/*/src; following them keeps the `exclude`
            // above from skipping @repo/* files.
            symlinks: true,
        },
        output: {
            path: path.resolve(__dirname, 'dist'),
            filename: 'main.js',
        },
        // Keep Node's real `__dirname`: `src/common/load-env.ts` finds the repo-root `.env` from the bundle.
        node: { __dirname: false, __filename: false },
        // A server bundle gains nothing from minifying and loses legible stack traces and Nest's class names.
        optimization: { minimize: false },
        plugins: isWatch ? [new RunBundlePlugin(path.resolve(__dirname, 'dist/main.js'))] : [],
    };
};
