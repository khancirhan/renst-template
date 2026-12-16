// Structure from shadcn/ui new-york-v4 "table" (fetched 2026-11-10); styles from the design system board.
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.tbl`: collapsed borders, 1px border.default under every row. Put it in a bordered card. */
function Table({ className, ...props }: ComponentProps<'table'>) {
    return (
        <div data-slot="table-container" className="relative w-full overflow-x-auto">
            <table data-slot="table" className={cn('w-full border-collapse text-body', className)} {...props} />
        </div>
    );
}

function TableHeader(props: ComponentProps<'thead'>) {
    return <thead data-slot="table-header" {...props} />;
}

function TableBody({ className, ...props }: ComponentProps<'tbody'>) {
    return <tbody data-slot="table-body" className={cn('[&_tr:last-child>td]:border-b-0', className)} {...props} />;
}

/** Hover bg.row-hover; selected (`data-state="selected"`) bg.selected. */
function TableRow({ className, ...props }: ComponentProps<'tr'>) {
    return (
        <tr
            data-slot="table-row"
            className={cn(
                'transition-colors duration-fast [tbody>&]:hover:bg-row-hover data-[state=selected]:bg-selected [tbody>&]:data-[state=selected]:hover:bg-selected',
                className,
            )}
            {...props}
        />
    );
}

/** 34px, bg.subtle, 12px medium muted. */
function TableHead({ className, ...props }: ComponentProps<'th'>) {
    return (
        <th
            data-slot="table-head"
            className={cn(
                'h-table-header border-b border-line bg-subtle px-3 text-left align-middle text-caption font-medium whitespace-nowrap text-fg-muted',
                className,
            )}
            {...props}
        />
    );
}

/** 8px top and bottom, so a row grows with its content (one line, two lines, a 28px `sm` control). */
function TableCell({ className, ...props }: ComponentProps<'td'>) {
    return (
        <td
            data-slot="table-cell"
            className={cn('border-b border-line px-3 py-2 align-middle whitespace-nowrap', className)}
            {...props}
        />
    );
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
