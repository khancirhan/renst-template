/** The permission check, without the session payload: what `useAccess` returns. */
export type Access = {
    can: (permission: string) => boolean;
};
