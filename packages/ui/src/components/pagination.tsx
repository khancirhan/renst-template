// Structure from shadcn/ui new-york-v4 "pagination" (fetched 2026-11-10); styles from the design system board.
// Board `.pg`: 30px cells, 8px corners, 4px apart; the current page is the selected tint, semibold.
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function Pagination({ className, ...props }: ComponentProps<'nav'>) {
    return <nav aria-label="Pagination" data-slot="pagination" className={cn('flex', className)} {...props} />;
}

function PaginationContent({ className, ...props }: ComponentProps<'ul'>) {
    return (
        <ul
            data-slot="pagination-content"
            className={cn('m-0 flex list-none items-center gap-1 p-0', className)}
            {...props}
        />
    );
}

function PaginationItem(props: ComponentProps<'li'>) {
    return <li data-slot="pagination-item" {...props} />;
}

const cell =
    'inline-flex h-[30px] min-w-[30px] items-center justify-center gap-1 rounded-sm px-2 text-fg-body tabular no-underline transition-colors duration-fast hover:bg-field bg-transparent disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:size-[15px]';

/** An <a> when given `href`, otherwise a <button> (for client-side paging with onClick). */
function PaginationLink({
    className,
    isActive,
    href,
    ...props
}: ComponentProps<'button'> & { isActive?: boolean; href?: string }) {
    const shared = {
        'aria-current': isActive ? ('page' as const) : undefined,
        'data-slot': 'pagination-link',
        'data-active': isActive,
        className: cn(
            cell,
            'data-[active=true]:bg-selected data-[active=true]:font-semibold data-[active=true]:text-fg-selected',
            className,
        ),
    };
    if (href) return <a href={href} {...shared} {...(props as ComponentProps<'a'>)} />;
    return <button type="button" {...shared} {...props} />;
}

function PaginationPrevious(props: ComponentProps<typeof PaginationLink>) {
    return (
        <PaginationLink aria-label="Previous page" {...props}>
            <ChevronLeft strokeWidth={2} />
        </PaginationLink>
    );
}

function PaginationNext(props: ComponentProps<typeof PaginationLink>) {
    return (
        <PaginationLink aria-label="Next page" {...props}>
            <ChevronRight strokeWidth={2} />
        </PaginationLink>
    );
}

function PaginationEllipsis({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            aria-hidden
            data-slot="pagination-ellipsis"
            className={cn(cell, 'hover:bg-transparent', className)}
            {...props}
        >
            <MoreHorizontal />
            <span className="sr-only">More pages</span>
        </span>
    );
}

export {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
};
