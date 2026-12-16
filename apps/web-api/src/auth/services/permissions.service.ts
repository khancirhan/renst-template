import { Injectable } from '@nestjs/common';
import { AppError } from '@repo/nest-common';
import { env } from '@/common/env';
import { Database } from '@/database/database';
import { NO_ACCESS } from '../constants/messages';
import { PermissionsRepository } from '../repositories/permissions.repository';
import type { Identity } from '../types/current-context';

const CACHE_TTL_MS = env.permissionsCacheTtlSeconds * 1000;
const MAX_CACHED = 10_000;

/**
 * Resolves the caller's permission keys in the token's tenant per request, never from the token, so a
 * suspension or role change takes effect without waiting for the token to expire.
 *
 * Cached in-process for `WEB_API_PERMISSIONS_CACHE_TTL_SECONDS`, keyed `${tenantId}:${accountId}`. That TTL
 * is the revocation lag for requests; `/auth/refresh` checks without the cache. Refusals are not cached.
 */
@Injectable()
export class PermissionsService {
    private readonly cache = new Map<string, { permissions: ReadonlySet<string>; expiresAt: number }>();

    constructor(
        private readonly database: Database,
        private readonly permissionsRepository: PermissionsRepository,
    ) {}

    async resolve({ accountId, tenantId }: Identity): Promise<ReadonlySet<string>> {
        const key = `${tenantId}:${accountId}`;
        const cached = this.cache.get(key);
        if (cached && cached.expiresAt > Date.now()) return cached.permissions;
        // Expired: drop it so the map doesn't keep every person × tenant pair forever.
        if (cached) this.cache.delete(key);

        const keys = await this.database.withTenantContext({ tenantId, accountId }, (tx) =>
            this.permissionsRepository.findPermissions(tx, tenantId, accountId),
        );
        if (!keys) throw AppError.forbidden(NO_ACCESS);

        const permissions = new Set(keys);
        // People who never come back would stay forever: past this size, sweep the expired entries.
        if (this.cache.size >= MAX_CACHED) {
            const now = Date.now();
            for (const [k, v] of this.cache) if (v.expiresAt <= now) this.cache.delete(k);
        }
        this.cache.set(key, { permissions, expiresAt: Date.now() + CACHE_TTL_MS });
        return permissions;
    }
}
