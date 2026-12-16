import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.card`: white, 1px border, 12px corners, no shadow. */
function Card({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="card"
            className={cn('flex flex-col overflow-hidden rounded-md border border-line bg-surface', className)}
            {...props}
        />
    );
}

/** Board `.card-h`: title and description on the left, CardAction on the right, rule below. */
function CardHeader({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-header"
            className={cn(
                'grid grid-cols-[1fr_auto] items-center gap-x-2.5 gap-y-0.5 border-b border-line px-4 py-3.5',
                className,
            )}
            {...props}
        />
    );
}

function CardTitle({ className, ...props }: ComponentProps<'h2'>) {
    return <h2 data-slot="card-title" className={cn('m-0 text-heading font-semibold', className)} {...props} />;
}

function CardDescription({ className, ...props }: ComponentProps<'p'>) {
    return <p data-slot="card-description" className={cn('m-0 text-caption text-fg-muted', className)} {...props} />;
}

function CardAction({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-action"
            className={cn('col-start-2 row-span-2 row-start-1 flex items-center gap-2', className)}
            {...props}
        />
    );
}

function CardContent({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="card-content" className={cn('px-4 py-3.5', className)} {...props} />;
}

function CardFooter({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-footer"
            className={cn('flex items-center justify-end gap-2 border-t border-line px-4 py-3', className)}
            {...props}
        />
    );
}

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
