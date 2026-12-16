/**
 * Every permission key the API checks: `<resource>.<action>`, actions from view / add / edit / delete. A new
 * resource adds its keys here, to the roles that need them in `database/seed.ts`, and to the web app's
 * `ALL_PERMISSIONS` mock (apps/web/mocks/session-mock.ts). Admin roles hold every key.
 */
export const PERMISSIONS = ['items.view', 'items.add', 'items.edit', 'items.delete'] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];
