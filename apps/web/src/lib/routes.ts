/**
 * Every path in the app. Route definitions and `nav-catalog.ts` read from here, so a path is never a string
 * literal at a call site and renaming one is one edit.
 */
export const routes = {
    login: '/login',
    items: '/items',
} as const;

export type AppPath = (typeof routes)[keyof typeof routes];
