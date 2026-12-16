/**
 * The oldest `apps/web` build this API still works with. Bump it in the same commit as an API change an older
 * web build can't handle (docs/api-contracts.md › Breaking changes lists what counts). The API sends it on every
 * response as `X-Min-Client-Version`; a build carrying a lower number tells the person to reload.
 */
export const CLIENT_VERSION = 1;
