// Structure from shadcn/ui new-york-v4 "breadcrumb" (fetched 2026-11-10); styles from the design system board.
// Board `.crumb`: 12px muted, 6px gaps, chevron separators; the current page medium text.primary.
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function Breadcrumb(props: ComponentProps<'nav'>) {
    return <nav aria-label="Breadcrumb" data-slot="breadcrumb" {...props} />;
}

function BreadcrumbList({ className, ...props }: ComponentProps<'ol'>) {
    return (
        <ol
            data-slot="breadcrumb-list"
            className={cn(
                'm-0 flex list-none flex-wrap items-center gap-1.5 p-0 text-caption text-fg-muted',
                className,
            )}
            {...props}
        />
    );
}

function BreadcrumbItem({ className, ...props }: ComponentProps<'li'>) {
    return <li data-slot="breadcrumb-item" className={cn('inline-flex items-center gap-1.5', className)} {...props} />;
}

function BreadcrumbLink({ asChild, className, ...props }: ComponentProps<'a'> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : 'a';
    return (
        <Comp
            data-slot="breadcrumb-link"
            className={cn('text-fg-muted no-underline transition-colors duration-fast hover:text-fg', className)}
            {...props}
        />
    );
}

function BreadcrumbPage({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            data-slot="breadcrumb-page"
            aria-current="page"
            className={cn('font-medium text-fg', className)}
            {...props}
        />
    );
}

function BreadcrumbSeparator({ children, className, ...props }: ComponentProps<'li'>) {
    return (
        <li
            data-slot="breadcrumb-separator"
            role="presentation"
            aria-hidden="true"
            className={cn('flex [&>svg]:size-3', className)}
            {...props}
        >
            {children ?? <ChevronRight strokeWidth={2} />}
        </li>
    );
}

function BreadcrumbEllipsis({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            data-slot="breadcrumb-ellipsis"
            role="presentation"
            aria-hidden="true"
            className={cn('flex size-5 items-center justify-center [&>svg]:size-[15px]', className)}
            {...props}
        >
            <MoreHorizontal />
            <span className="sr-only">More</span>
        </span>
    );
}

export {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
};
