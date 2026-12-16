import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/**
 * The service worker that answers `/api/*` in the browser (`VITE_ENABLE_MOCKS`). Imported dynamically by
 * `main.tsx` so neither msw nor any mock row reaches a production bundle.
 */
export const worker = setupWorker(...handlers);
