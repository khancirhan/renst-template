import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

// Parts and slot names follow shadcn's "empty"; the look is the board's "Empty state":
// dashed 1px border.strong box, 12px corners, centred, 40px grey icon tile.

function Empty({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="empty"
            className={cn(
                'flex flex-col items-center gap-2 rounded-md border border-dashed border-line-strong p-[22px] text-center',
                className,
            )}
            {...props}
        />
    );
}

function EmptyHeader({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="empty-header" className={cn('contents', className)} {...props} />;
}

function EmptyMedia({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="empty-icon"
            className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-md bg-field text-fg-muted [&_svg]:size-[18px]',
                className,
            )}
            {...props}
        />
    );
}

function EmptyTitle({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="empty-title" className={cn('font-semibold text-fg', className)} {...props} />;
}

function EmptyDescription({ className, ...props }: ComponentProps<'p'>) {
    return <p data-slot="empty-description" className={cn('m-0 text-[12.5px] text-fg-muted', className)} {...props} />;
}

function EmptyContent({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="empty-content" className={cn('mt-1 flex items-center gap-2', className)} {...props} />;
}

export { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle };
