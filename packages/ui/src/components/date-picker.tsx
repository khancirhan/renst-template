import { formatDate } from '@repo/utils';
import { Calendar as CalendarIcon } from 'lucide-react';
import { useState } from 'react';
import type { Matcher } from 'react-day-picker';
import { cn } from '../lib/cn';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

export interface DatePickerProps {
    /** A calendar day (local midnight). */
    value: Date | undefined;
    onChange: (value: Date | undefined) => void;
    /** The tenant's IANA zone; decides which day is "today". */
    timezone?: string;
    placeholder?: string;
    /** Days that can't be picked (closed days, the past…). */
    disabledDays?: Matcher | Matcher[];
    id?: string;
    disabled?: boolean;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    className?: string;
}

/** Board "Date of birth · date": the filled field with a calendar icon, opening the Calendar in a popover. */
export function DatePicker({
    value,
    onChange,
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    placeholder = 'Pick a date',
    disabledDays,
    className,
    ...trigger
}: DatePickerProps) {
    const [open, setOpen] = useState(false);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                data-slot="date-picker"
                className={cn(
                    'flex h-control-md w-full min-w-0 items-center gap-2 rounded-sm border border-transparent bg-field px-3 text-left text-body text-fg outline-none',
                    'transition-[background-color,border-color,box-shadow] duration-base',
                    // hover grey only at rest: focused, open and invalid stay white
                    'hover:not-focus-visible:not-data-[state=open]:not-aria-invalid:bg-field-hover',
                    'focus-visible:border-focus focus-visible:bg-surface focus-visible:shadow-focus',
                    'data-[state=open]:border-focus data-[state=open]:bg-surface data-[state=open]:shadow-focus',
                    'aria-invalid:border-invalid aria-invalid:bg-surface disabled:cursor-not-allowed disabled:opacity-50',
                    className,
                )}
                {...trigger}
            >
                <span className={cn('flex-1 truncate', !value && 'text-fg-hint')}>
                    {value ? formatDate(value) : placeholder}
                </span>
                <CalendarIcon className="size-[15px] shrink-0 text-fg-muted" strokeWidth={1.8} aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto">
                <Calendar
                    mode="single"
                    selected={value}
                    defaultMonth={value}
                    timeZone={timezone}
                    disabled={disabledDays}
                    onSelect={(d) => {
                        onChange(d);
                        setOpen(false);
                    }}
                    autoFocus
                />
            </PopoverContent>
        </Popover>
    );
}
