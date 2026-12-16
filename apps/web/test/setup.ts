import '@testing-library/jest-dom/vitest';
import { resetItemsMock } from '@mocks/items-mock';
import { resetSessionMock } from '@mocks/session-mock';
import { clearAccessToken } from '@repo/api-client';
import { toast } from '@repo/ui';
import { cleanup, configure } from '@testing-library/react';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { queryClient } from '@/lib/query-client';
import { clearSession } from '@/session';
import { server } from './server';

// findBy/waitFor default to 1s, which a busy machine misses at random.
configure({ asyncUtilTimeout: 5000 });

// jsdom gaps that Radix and sonner hit.
globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.setPointerCapture ??= () => {};
Element.prototype.releasePointerCapture ??= () => {};
window.matchMedia ??= (query: string) =>
    ({
        matches: false,
        media: query,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent: () => false,
        onchange: null,
    }) as MediaQueryList;

// `refreshAccessToken` fetches a relative URL, which Node's fetch rejects.
const nodeFetch = globalThis.fetch;
globalThis.fetch = (input, init) =>
    nodeFetch(typeof input === 'string' ? new URL(input, location.href).toString() : input, init);

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
// Token, session, query cache and the mock data are module-level state: reset all of it between tests.
afterEach(() => {
    cleanup();
    toast.dismiss(); // sonner keeps its toasts between tests
    server.resetHandlers();
    clearAccessToken();
    clearSession();
    queryClient.clear();
    resetSessionMock();
    resetItemsMock();
    localStorage.clear();
});
afterAll(() => server.close());
