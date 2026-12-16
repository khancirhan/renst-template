// Structure from shadcn/ui new-york-v4 "command" (fetched 2026-11-10); styles from the design system board.
// No CommandDialog: shadcn's wraps its dialog, and we have no command palette to put in a Modal.
import { Command as CommandPrimitive } from 'cmdk';
import { Search } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { menuItemBase, menuSeparator } from '../lib/overlay';

function Command({ className, ...props }: ComponentProps<typeof CommandPrimitive>) {
    return (
        <CommandPrimitive
            data-slot="command"
            className={cn('flex size-full flex-col overflow-hidden bg-surface text-body text-fg-body', className)}
            {...props}
        />
    );
}

/** A search row: 15px icon, 34px tall, rule below. */
function CommandInput({ className, ...props }: ComponentProps<typeof CommandPrimitive.Input>) {
    return (
        <div
            data-slot="command-input-wrapper"
            className="flex h-control-md items-center gap-2 border-b border-line px-3"
        >
            <Search className="size-[15px] shrink-0 text-fg-muted" strokeWidth={1.8} aria-hidden="true" />
            <CommandPrimitive.Input
                data-slot="command-input"
                className={cn(
                    'h-full w-full min-w-0 bg-transparent text-fg outline-none placeholder:text-fg-hint disabled:cursor-not-allowed disabled:opacity-50',
                    className,
                )}
                {...props}
            />
        </div>
    );
}

function CommandList({ className, ...props }: ComponentProps<typeof CommandPrimitive.List>) {
    return (
        <CommandPrimitive.List
            data-slot="command-list"
            className={cn('max-h-[300px] scroll-py-1.25 overflow-x-hidden overflow-y-auto p-1.25', className)}
            {...props}
        />
    );
}

function CommandEmpty(props: ComponentProps<typeof CommandPrimitive.Empty>) {
    return <CommandPrimitive.Empty data-slot="command-empty" className="py-5 text-center text-fg-muted" {...props} />;
}

function CommandGroup({ className, ...props }: ComponentProps<typeof CommandPrimitive.Group>) {
    return (
        <CommandPrimitive.Group
            data-slot="command-group"
            className={cn(
                '[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-fg-muted',
                className,
            )}
            {...props}
        />
    );
}

function CommandSeparator({ className, ...props }: ComponentProps<typeof CommandPrimitive.Separator>) {
    return (
        <CommandPrimitive.Separator data-slot="command-separator" className={cn(menuSeparator, className)} {...props} />
    );
}

/** A menu row (board `.mi`); cmdk marks the highlighted one with data-selected. */
function CommandItem({ className, ...props }: ComponentProps<typeof CommandPrimitive.Item>) {
    return (
        <CommandPrimitive.Item
            data-slot="command-item"
            className={cn(
                menuItemBase,
                'data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-[selected=true]:bg-field data-[selected=true]:text-fg',
                className,
            )}
            {...props}
        />
    );
}

function CommandShortcut({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            data-slot="command-shortcut"
            className={cn(
                'ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-line-strong bg-surface px-[5px] text-[11px] text-fg-muted',
                className,
            )}
            {...props}
        />
    );
}

export {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
};
