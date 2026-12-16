import { handlers } from '@mocks/handlers';
import { setupServer } from 'msw/node';

/** The same fake API the browser mock uses (`VITE_ENABLE_MOCKS`), served to jsdom. */
export const server = setupServer(...handlers);
