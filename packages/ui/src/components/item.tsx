// Structure from shadcn/ui new-york-v4 "item" (fetched 2026-11-10); styles from the design system board.
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** A list of Items, 8px apart. */
function ItemGroup({ className, ...props }: ComponentProps<'div'>) {
    return <div role="list" data-slot="item-group" className={cn('flex flex-col gap-2', className)} {...props} />;
}

/**
 * A bordered row: media, title over description, actions on the right. Not on the board yet; one look
 * (card styles, `radius.md`, 12px 14px). As a link (`asChild`) it hovers to bg.row-hover.
 */
function Item({ className, asChild = false, ...props }: ComponentProps<'div'> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : 'div';
    return (
        <Comp
            data-slot="item"
            className={cn(
                'flex items-center gap-3 rounded-md border border-line bg-surface px-3.5 py-3 text-fg no-underline transition-colors duration-fast [a&]:hover:bg-row-hover',
                className,
            )}
            {...props}
        />
    );
}

/** 32px `bg.selected` square with a 16px icon, like the stat tile's. */
function ItemMedia({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="item-media"
            className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-sm bg-selected text-fg-selected [&_svg]:size-4',
                className,
            )}
            {...props}
        />
    );
}

function ItemContent({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div data-slot="item-content" className={cn('flex min-w-0 flex-1 flex-col gap-0.5', className)} {...props} />
    );
}

function ItemTitle({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="item-title" className={cn('font-medium text-fg', className)} {...props} />;
}

function ItemDescription({ className, ...props }: ComponentProps<'p'>) {
    return (
        <p
            data-slot="item-description"
            className={cn('m-0 line-clamp-2 text-caption text-fg-muted', className)}
            {...props}
        />
    );
}

function ItemActions({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="item-actions" className={cn('flex shrink-0 items-center gap-2', className)} {...props} />;
}

export { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle };
