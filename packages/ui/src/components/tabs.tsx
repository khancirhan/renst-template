// Structure from shadcn/ui new-york-v4 "tabs" (fetched 2026-11-10); styles from the design system board.
// Three kinds: `section` tabs on the bottom edge of a PageHeader or the top of a card,
// `filter` tabs inside a table card under its toolbar, `pill` tabs above the content they switch.
// The SegmentedControl (toggle-group) switches a mode, not a section.
import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
    return <TabsPrimitive.Root data-slot="tabs" className={cn('flex flex-col', className)} {...props} />;
}

function TabsList({
    className,
    variant = 'section',
    ...props
}: ComponentProps<typeof TabsPrimitive.List> & { variant?: 'section' | 'filter' | 'pill' }) {
    return (
        <TabsPrimitive.List
            data-slot="tabs-list"
            data-variant={variant}
            className={cn(
                'group/tabs-list isolate flex overflow-x-auto',
                // overflow-x-auto clips anything below the list, so the underline can't hang 1px out of it:
                // section tabs pull the whole list onto the header's rule; filter tabs draw their rule inside.
                // plain classes, not data-[variant] ones, so a consumer's px-4 outranks and merges over them
                variant === 'section'
                    ? '-mb-px gap-5 px-0.5'
                    : variant === 'pill'
                      ? 'shrink-0 gap-1'
                      : 'relative gap-1 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line',
                className,
            )}
            {...props}
        />
    );
}

/** Section: 32px, selected semibold with a 2px primary underline. Filter: 34px, 10px padding, medium.
 *  Pill: 32px, 12px padding, radius.sm, no underline; selected is a selected-tab fill, semibold. */
function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
    return (
        <TabsPrimitive.Trigger
            data-slot="tabs-trigger"
            className={cn(
                'group/tab relative z-10 inline-flex shrink-0 items-center gap-1.5 border-b-2 border-transparent bg-transparent font-medium whitespace-nowrap text-fg-muted',
                'transition-colors duration-fast hover:text-fg disabled:pointer-events-none disabled:opacity-50',
                // the list clips overflow, so the spec's 2px focus outline goes inside the tab instead of 2px out
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                'data-[state=active]:border-primary data-[state=active]:text-fg',
                'group-data-[variant=section]/tabs-list:h-8 group-data-[variant=section]/tabs-list:data-[state=active]:font-semibold',
                'group-data-[variant=filter]/tabs-list:h-control-md group-data-[variant=filter]/tabs-list:px-2.5',
                'group-data-[variant=pill]/tabs-list:h-8 group-data-[variant=pill]/tabs-list:rounded-sm group-data-[variant=pill]/tabs-list:border-b-0 group-data-[variant=pill]/tabs-list:px-3 group-data-[variant=pill]/tabs-list:text-fg-secondary',
                'group-data-[variant=pill]/tabs-list:data-[state=inactive]:hover:bg-field-hover group-data-[variant=pill]/tabs-list:data-[state=inactive]:hover:text-fg',
                'group-data-[variant=pill]/tabs-list:data-[state=active]:bg-selected-tab group-data-[variant=pill]/tabs-list:data-[state=active]:font-semibold group-data-[variant=pill]/tabs-list:data-[state=active]:text-fg-selected-tab',
                className,
            )}
            {...props}
        />
    );
}

/** The count chip after a tab label: neutral, selected tint on the active tab (white on an active pill). */
function TabsCount({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            data-slot="tabs-count"
            className={cn(
                'inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-xs bg-field px-1.5 text-[11px] font-semibold text-fg-body tabular',
                'group-data-[state=active]/tab:bg-selected group-data-[state=active]/tab:text-fg-selected',
                'group-data-[variant=pill]/tabs-list:bg-field-hover group-data-[variant=pill]/tabs-list:group-data-[state=active]/tab:bg-surface group-data-[variant=pill]/tabs-list:group-data-[state=active]/tab:text-fg-selected-tab',
                className,
            )}
            {...props}
        />
    );
}

function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
    return <TabsPrimitive.Content data-slot="tabs-content" className={cn('outline-none', className)} {...props} />;
}

export { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger };
