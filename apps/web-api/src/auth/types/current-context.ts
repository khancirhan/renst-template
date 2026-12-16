/** Who the access token says is calling, and where. Set on the request by `JwtAuthGuard`; no database read. */
export interface Identity {
    accountId: string;
    tenantId: string;
}

/**
 * What a guarded route works with: set by `PermissionsGuard` once the membership at `tenantId` is confirmed.
 * Structurally a `TenantContext`, so it passes straight into `database.withTenantContext(ctx, …)`.
 */
export interface CurrentContext extends Identity {
    permissions: ReadonlySet<string>;
}
