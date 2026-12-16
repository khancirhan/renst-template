/**
 * A write broke a unique index. Repositories throw this (translating the driver's own error: Postgres
 * `23505`, MongoDB `E11000`) so services stay database-agnostic. Services catch it **outside** the
 * transaction, because in Postgres the transaction is already aborted, and turn it into the contract's 422.
 */
export class UniqueViolation extends Error {
    constructor(readonly constraint: string) {
        super(`Unique violation: ${constraint}`);
        this.name = 'UniqueViolation';
    }
}

export const isUniqueViolation = (error: unknown, constraint: string): boolean =>
    error instanceof UniqueViolation && error.constraint === constraint;
