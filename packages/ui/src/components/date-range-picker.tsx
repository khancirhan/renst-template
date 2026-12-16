import { formatDate } from '@repo/utils';
import { addDays, differenceInCalendarDays, endOfMonth, isValid, parse, startOfMonth, subMonths } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from './button';
import { Field, FieldError, FieldLabel } from './field';
import { Input } from './input';
import { Popover, PopoverAnchor, PopoverContent } from './popover';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';

export type DateRangeValue =
    | { period: 'today' | '7d' | '30d' }
    | {
          period: 'custom';
          /** Calendar days (local midnight), inclusive. */
          from: Date;
          to: Date;
      };

export interface DateRangePickerProps {
    value: DateRangeValue;
    onChange: (value: DateRangeValue) => void;
    /** Longest custom range; Reports uses 92 (about 3 months). */
    maxDays?: number;
    /** The tenant's IANA zone; decides which day is "today" for the presets and the latest day "To" may be. */
    timezone?: string;
    'aria-label'?: string;
}

const INPUT_FORMAT = 'dd/MM/yyyy';
const parseDay = (text: string) => {
    const d = parse(text.trim(), 'd/M/yyyy', new Date());
    return isValid(d) && text.trim().length >= 8 ? d : undefined;
};
const todayIn = (timezone: string) => parse(formatDate(new Date(), 'yyyy-MM-dd', timezone), 'yyyy-MM-dd', new Date());

/** The rule a custom range breaks, in the board's words and order, or null when it's valid. */
export function rangeError(from: Date | undefined, to: Date | undefined, maxDays: number, today?: Date): string | null {
    if (!from || !to) return 'Pick both dates.';
    if (from > to) return '“From” must be on or before “To”.';
    if (today && to > today) return `Reports run up to today, ${formatDate(today, 'd MMM')}.`;
    if (differenceInCalendarDays(to, from) + 1 > maxDays)
        return `Pick up to ${maxDays} days (about ${Math.round(maxDays / 30.5)} months).`;
    return null;
}

/**
 * A SegmentedControl (Today / 7 days / 30 days / Custom);
 * Custom opens the board's "Custom range" popover: presets, From and To (up to today), a day count, Apply once valid.
 * After applying, the Custom segment shows the range ("1 Sep – 15 Sep").
 */
export function DateRangePicker({
    value,
    onChange,
    maxDays = 92,
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    'aria-label': ariaLabel = 'Period',
}: DateRangePickerProps) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const [fromText, setFromText] = useState('');
    const [toText, setToText] = useState('');
    const [touched, setTouched] = useState(false);

    const from = parseDay(fromText);
    const to = parseDay(toText);
    const error = rangeError(from, to, maxDays, todayIn(timezone));
    const days = from && to ? differenceInCalendarDays(to, from) + 1 : 0;

    const draft = (f: Date, t: Date) => {
        setFromText(formatDate(f, INPUT_FORMAT));
        setToText(formatDate(t, INPUT_FORMAT));
        setTouched(true);
    };
    const openCustom = () => {
        if (value.period === 'custom') draft(value.from, value.to);
        else {
            setFromText('');
            setToText('');
            setTouched(false);
        }
        setOpen(true);
    };
    const today = () => todayIn(timezone);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <ToggleGroup
                type="single"
                aria-label={ariaLabel}
                value={value.period}
                onValueChange={(v) => {
                    if (v === 'today' || v === '7d' || v === '30d') onChange({ period: v });
                }}
            >
                <ToggleGroupItem value="today">Today</ToggleGroupItem>
                <ToggleGroupItem value="7d">7 days</ToggleGroupItem>
                <ToggleGroupItem value="30d">30 days</ToggleGroupItem>
                <PopoverAnchor asChild>
                    <ToggleGroupItem value="custom" aria-haspopup="dialog" aria-expanded={open} onClick={openCustom}>
                        {value.period === 'custom'
                            ? `${formatDate(value.from, 'd MMM')} – ${formatDate(value.to, 'd MMM')}`
                            : 'Custom'}
                    </ToggleGroupItem>
                </PopoverAnchor>
            </ToggleGroup>
            <PopoverContent align="end" className="w-[300px] gap-3 p-3.5" aria-label="Custom range">
                <b className="text-[14px] font-semibold text-fg">Custom range</b>
                <div className="flex flex-wrap gap-1.5">
                    <Button size="sm" onClick={() => draft(startOfMonth(today()), today())}>
                        This month
                    </Button>
                    <Button
                        size="sm"
                        onClick={() => {
                            const last = subMonths(today(), 1);
                            draft(startOfMonth(last), endOfMonth(last));
                        }}
                    >
                        Last month
                    </Button>
                    <Button size="sm" onClick={() => draft(addDays(today(), -13), today())}>
                        Last 14 days
                    </Button>
                    <Button size="sm" onClick={() => draft(addDays(today(), -89), today())}>
                        Last 90 days
                    </Button>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                    <Field>
                        <FieldLabel htmlFor={`${id}-from`}>From</FieldLabel>
                        <Input
                            id={`${id}-from`}
                            inputMode="numeric"
                            placeholder="dd/mm/yyyy"
                            leftIcon={<CalendarIcon strokeWidth={1.8} />}
                            value={fromText}
                            onChange={(e) => setFromText(e.target.value)}
                            onBlur={() => toText && setTouched(true)}
                            aria-invalid={(touched && !!error) || undefined}
                            aria-describedby={touched && error ? `${id}-err` : undefined}
                        />
                    </Field>
                    <Field>
                        <FieldLabel htmlFor={`${id}-to`}>To</FieldLabel>
                        <Input
                            id={`${id}-to`}
                            inputMode="numeric"
                            placeholder="dd/mm/yyyy"
                            leftIcon={<CalendarIcon strokeWidth={1.8} />}
                            value={toText}
                            onChange={(e) => setToText(e.target.value)}
                            onBlur={() => setTouched(true)}
                            aria-invalid={(touched && !!error) || undefined}
                            aria-describedby={touched && error ? `${id}-err` : undefined}
                        />
                    </Field>
                </div>
                {touched && error ? (
                    <FieldError id={`${id}-err`}>{error}</FieldError>
                ) : (
                    days > 0 &&
                    !error && (
                        <span className="text-caption text-fg-muted">
                            {days} {days === 1 ? 'day' : 'days'} · compared with the {days} days before
                        </span>
                    )
                )}
                <div className="flex justify-end gap-2">
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button
                        variant="primary"
                        disabled={!!error}
                        onClick={() => {
                            if (from && to && !error) onChange({ period: 'custom', from, to });
                            setOpen(false);
                        }}
                    >
                        Apply
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
