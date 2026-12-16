import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/** Opts a controller or route out of the global `JwtAuthGuard` and `PermissionsGuard` (sign-in, health). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
