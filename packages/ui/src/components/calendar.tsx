// Structure from shadcn/ui new-york-v4 "calendar" (fetched 2026-11-10); styles from the design system board.
// Board "Date & time": 34px cells, 2px apart, 8px corners. Today: primary outline. Selected: solid primary.
// Range: selected tint. Has bookings (`modifiers={{ booked }}`): a dot. Closed (disabled): struck through.
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ComponentProps } from 'react';
import { DayPicker } from 'react-day-picker';
import { cn } from '../lib/cn';
import { buttonVariants } from './button';

const navButton = cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'w-control-sm px-0');

function Calendar({
    className,
    classNames,
    showOutsideDays = true,
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone,
    ...props
}: ComponentProps<typeof DayPicker>) {
    return (
        <DayPicker
            data-slot="calendar"
            showOutsideDays={showOutsideDays}
            weekStartsOn={1}
            timeZone={timeZone}
            className={cn('relative w-fit text-body text-fg', className)}
            formatters={{ formatWeekdayName: (date) => format(date, 'EEEEEE') }}
            classNames={{
                months: 'relative flex gap-6',
                month: 'flex flex-1 flex-col gap-3',
                nav: 'absolute top-0 right-0 z-10 flex gap-0.5',
                button_previous: navButton,
                button_next: navButton,
                month_caption: 'flex h-control-sm items-center',
                caption_label: 'font-semibold',
                month_grid: 'w-fit border-separate border-spacing-0.5 -m-0.5',
                weekday: 'h-6 w-[34px] p-0 text-hint font-normal text-fg-muted',
                day: 'relative size-[34px] rounded-sm p-0 text-center tabular',
                day_button:
                    'flex size-full items-center justify-center rounded-sm bg-transparent text-inherit transition-colors duration-fast hover:bg-field disabled:cursor-not-allowed disabled:hover:bg-transparent',
                today: 'font-semibold text-fg-selected inset-ring inset-ring-primary',
                selected: 'bg-primary font-semibold text-fg-on-primary [&>button]:hover:bg-primary-hover',
                range_start: 'bg-primary text-fg-on-primary',
                range_end: 'bg-primary text-fg-on-primary',
                range_middle:
                    'rounded-none bg-selected font-normal text-info-fg inset-ring-0 [&>button]:hover:bg-selected-strong/15',
                outside: 'text-fg-hint',
                disabled: 'text-fg-hint line-through',
                hidden: 'invisible',
                ...classNames,
            }}
            modifiersClassNames={{
                booked: 'after:absolute after:bottom-1 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-primary aria-selected:after:bg-white',
            }}
            components={{
                Chevron: ({ orientation, className: c }) =>
                    orientation === 'left' ? (
                        <ChevronLeft className={cn('size-[13px]', c)} strokeWidth={2} />
                    ) : (
                        <ChevronRight className={cn('size-[13px]', c)} strokeWidth={2} />
                    ),
            }}
            {...props}
        />
    );
}

export { Calendar };
