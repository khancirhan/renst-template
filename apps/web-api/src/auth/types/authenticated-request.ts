import type { Request } from 'express';
import type { CurrentContext, Identity } from './current-context';

/** `identity` is set by `JwtAuthGuard`, `ctx` by `PermissionsGuard`. */
export type AuthenticatedRequest = Request & { identity: Identity; ctx: CurrentContext };
