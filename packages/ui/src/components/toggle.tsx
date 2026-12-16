// Structure from shadcn/ui new-york-v4 "toggle" (fetched 2026-11-10); styles from the design system board.
// One look: a ghost 34px control whose "on" state is the selected tint (board rule "Selected state").
import { cva, type VariantProps } from 'class-variance-authority';
import { Toggle as TogglePrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

const toggleVariants = cva(
    'inline-flex h-control-md shrink-0 items-center justify-center gap-1.5 rounded-sm px-2.5 font-medium whitespace-nowrap text-fg-body transition-colors duration-fast hover:bg-field disabled:pointer-events-none disabled:opacity-45 data-[state=on]:bg-selected data-[state=on]:text-fg-selected [&_svg]:size-[15px] [&_svg]:shrink-0',
);

function Toggle({
    className,
    ...props
}: ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
    return <TogglePrimitive.Root data-slot="toggle" className={cn(toggleVariants(), className)} {...props} />;
}

export { Toggle, toggleVariants };
