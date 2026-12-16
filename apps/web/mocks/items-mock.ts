import type { ItemListItemDto } from '@repo/web-schemas';
import { ACME_ID, GLOBEX_ID } from './session-mock';

const at = '2026-01-15T09:30:00.000Z';
const seed = (): Record<string, ItemListItemDto[]> => ({
    [ACME_ID]: [
        { id: 'itm_alpha', name: 'Alpha', status: 'active', updatedAt: at },
        { id: 'itm_bravo', name: 'Bravo', status: 'active', updatedAt: at },
        { id: 'itm_charlie', name: 'Charlie', status: 'inactive', updatedAt: at },
        { id: 'itm_delta', name: 'Delta', status: 'active', updatedAt: at },
        { id: 'itm_echo', name: 'Echo', status: 'inactive', updatedAt: at },
    ],
    [GLOBEX_ID]: [{ id: 'itm_globex', name: 'Globex only', status: 'inactive', updatedAt: at }],
});

/** Each tenant's items, as the API seeds them. Mutated in place by the handlers; reset after every test. */
export const itemsMock: Record<string, ItemListItemDto[]> = seed();

export function resetItemsMock(): void {
    Object.assign(itemsMock, seed());
}
