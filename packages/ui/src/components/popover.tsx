// Structure from shadcn/ui new-york-v4 "popover" (fetched 2026-11-10); styles from the design system board.
import { Popover as PopoverPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { floating } from '../lib/overlay';

function Popover(props: ComponentProps<typeof PopoverPrimitive.Root>) {
    return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: ComponentProps<typeof PopoverPrimitive.Trigger>) {
    return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

/** Board popover: the floating surface with 12px padding and 8px gaps. */
function PopoverContent({
    className,
    align = 'center',
    sideOffset = 4,
    ...props
}: ComponentProps<typeof PopoverPrimitive.Content>) {
    return (
        <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
                data-slot="popover-content"
                align={align}
                sideOffset={sideOffset}
                className={cn(
                    floating,
                    'flex w-72 origin-(--radix-popover-content-transform-origin) flex-col gap-2 p-3',
                    className,
                )}
                {...props}
            />
        </PopoverPrimitive.Portal>
    );
}

function PopoverAnchor(props: ComponentProps<typeof PopoverPrimitive.Anchor>) {
    return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

function PopoverHeader({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="popover-header" className={cn('flex flex-col gap-0.5', className)} {...props} />;
}

function PopoverTitle({ className, ...props }: ComponentProps<'h2'>) {
    return <h2 data-slot="popover-title" className={cn('m-0 text-body font-semibold text-fg', className)} {...props} />;
}

function PopoverDescription({ className, ...props }: ComponentProps<'p'>) {
    return <p data-slot="popover-description" className={cn('m-0 text-caption text-fg-muted', className)} {...props} />;
}

export { Popover, PopoverAnchor, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger };
