import { SetMetadata } from '@nestjs/common';
import type { PermissionKey } from '../constants/permissions';

export const ACCESS_RULE_KEY = 'accessRule';

/** The rule value for `@RequireMember()`; never a permission key (those contain a dot). */
export const MEMBER_RULE = 'member';

/**
 * `@RequirePermission('items.add')`: the caller must hold that key in the token's tenant. With several keys,
 * any one of them will do (`@RequirePermission('items.add', 'items.edit')`). Read by `PermissionsGuard`,
 * which refuses a route with no rule at all (fail closed).
 */
export const RequirePermission = (...keys: [PermissionKey, ...PermissionKey[]]) => SetMetadata(ACCESS_RULE_KEY, keys);

/** Any active member of the token's tenant may call it (`/me`). */
export const RequireMember = () => SetMetadata(ACCESS_RULE_KEY, MEMBER_RULE);
