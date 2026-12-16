import { TZDate } from '@date-fns/tz';
import { format as formatWith, isSameDay, isSameWeek } from 'date-fns';

/**
 * Date formatting for the whole app (genuinely cross-feature: every screen renders the same shapes).
 *
 * Every timestamp on the wire is ISO UTC and every one of these takes the
 * tenant's IANA timezone. Plain `date-fns/format` would use
 * the *browser's* zone, so someone on a laptop still set to UTC would read every
 * event hours off — silently, and only
 * wrong for the people travelling. `TZDate` (date-fns v4's companion) is what
 * makes the zone explicit rather than ambient.
 */

/**
 * Note the lowercase tokens. date-fns uses Unicode patterns, where `DD` is
 * day-of-year and `YYYY` is week-numbering year — and v2+ throws on both rather
 * than silently producing a wrong date near new year. `dd`/`yyyy` are the ones
 * you want.
 */
// Per project: these default to English with a 12-hour clock. Change them here, once (`HH:mm` for 24-hour),
// and pass a date-fns `locale` to `formatWith` for month names in another language.
export const DATE_FORMAT = 'dd MMM yyyy';
export const TIME_FORMAT = 'h:mm a';
export const DATE_TIME_FORMAT = 'dd MMM, h:mm a';

export type DateInput = string | number | Date;

/** Reads the instant in `timezone`; without one, the browser's own zone. */
function zoned(date: DateInput, timezone?: string): Date {
    const instant = date instanceof Date ? date : new Date(date);
    return timezone ? new TZDate(instant, timezone) : instant;
}

export function formatDate(date: DateInput, format: string = DATE_FORMAT, timezone?: string): string {
    return formatWith(zoned(date, timezone), format);
}

/** Clock time alone: "10:30 AM". */
export function formatTime(date: DateInput, timezone?: string): string {
    return formatDate(date, TIME_FORMAT, timezone);
}

/** True when the instant falls on today's date *in that timezone*, not the viewer's. */
export function isToday(date: DateInput, timezone?: string, now: DateInput = new Date()): boolean {
    return isSameDay(zoned(date, timezone), zoned(now, timezone));
}

/** True when the instant falls in the current Mon-Sun week *in that timezone* — what a "New this week" badge checks against. */
export function isThisWeek(date: DateInput, timezone?: string, now: DateInput = new Date()): boolean {
    return isSameWeek(zoned(date, timezone), zoned(now, timezone), { weekStartsOn: 1 });
}

/**
 * Upcoming events: "Today, 10:30 AM" when it lands today in the tenant's
 * timezone, otherwise "22 Sep, 10:30 AM".
 *
 * Relative by nature, which is why the server never sends it pre-formatted — it
 * would be wrong in a tab left open past midnight, and would need the server to
 * guess a timezone it does not own.
 */
export function formatDateTime(date: DateInput, timezone?: string, now: DateInput = new Date()): string {
    if (isToday(date, timezone, now)) return `Today, ${formatTime(date, timezone)}`;
    return formatDate(date, DATE_TIME_FORMAT, timezone);
}
