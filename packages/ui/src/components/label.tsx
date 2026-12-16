// Structure from shadcn/ui new-york-v4 "label" (fetched 2026-11-10); styles from the design system board.
import { Label as LabelPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.lbl`: 12px medium, text.body. */
function Label({ className, ...props }: ComponentProps<typeof LabelPrimitive.Root>) {
    return (
        <LabelPrimitive.Root
            data-slot="label"
            className={cn(
                'flex items-center gap-1 text-caption font-medium text-fg-body select-none',
                'peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
                className,
            )}
            {...props}
        />
    );
}

export { Label };
