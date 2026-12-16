// Structure from shadcn/ui new-york-v4 "toggle-group" (fetched 2026-11-10); styles from the design system board.
// The board's SegmentedControl (`.seg`): a field-grey track, 2px padding; 30px segments, the chosen one
// white with shadow.sm. Use `type="single"` for a mode or period, 2–5 options.
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function ToggleGroup({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Root>) {
    return (
        <ToggleGroupPrimitive.Root
            data-slot="toggle-group"
            className={cn('inline-flex w-fit items-center rounded-sm bg-field p-0.5', className)}
            {...props}
        />
    );
}

function ToggleGroupItem({ className, ...props }: ComponentProps<typeof ToggleGroupPrimitive.Item>) {
    return (
        <ToggleGroupPrimitive.Item
            data-slot="toggle-group-item"
            className={cn(
                'inline-flex h-[30px] shrink-0 items-center justify-center gap-1.5 rounded-xs px-3 font-medium whitespace-nowrap text-fg-muted',
                'transition-[background-color,color,box-shadow] duration-fast hover:text-fg disabled:pointer-events-none disabled:opacity-45',
                'data-[state=on]:bg-surface data-[state=on]:text-fg data-[state=on]:shadow-sm',
                className,
            )}
            {...props}
        />
    );
}

export { ToggleGroup, ToggleGroupItem };
