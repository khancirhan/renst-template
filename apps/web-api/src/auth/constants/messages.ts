/** Sign-in copy. The client shows these as they are, so they are written for the person signing in. */
export const NO_MATCH = 'That email and password don’t match.';
export const LOCKED = 'Too many tries. This account is locked for 15 minutes.';
export const NO_TENANT = 'This account isn’t active in any workspace. Ask your admin.';
export const NO_ACCESS = 'You don’t have access to this workspace.';
export const FORBIDDEN = 'You don’t have permission to do this.';

export const triesLeft = (n: number): string =>
    `${NO_MATCH} ${n} ${n === 1 ? 'try' : 'tries'} left before the account locks for 15 minutes.`;
