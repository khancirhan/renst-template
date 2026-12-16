/**
 * The tenant's clock. "Today" and "now" are always in the tenant's IANA timezone, never the server's: near
 * midnight the two disagree on the date. Compute them here, once per request, and pass them to queries as
 * parameters; never `current_date` / `now()` in a query. Dates are `YYYY-MM-DD`, times `HH:mm`.
 */

export const tenantToday = (timeZone: string, now: Date = new Date()): string =>
    new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);

export const tenantTime = (timeZone: string, now: Date = new Date()): string =>
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now);

/** Calendar arithmetic at UTC noon, so no timezone or DST shift can move the date. */
export const addDays = (iso: string, n: number): string =>
    new Date(Date.parse(`${iso}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** A real calendar date in `YYYY-MM-DD` (wire schemas only check the shape; 2026-02-30 must not reach a query). */
export const isRealDate = (d: string): boolean => {
    const t = Date.parse(`${d}T12:00:00Z`);
    return /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(t) && new Date(t).toISOString().startsWith(d);
};

/** 0 = Sunday. */
export const weekday = (iso: string): number => new Date(`${iso}T12:00:00Z`).getUTCDay();
