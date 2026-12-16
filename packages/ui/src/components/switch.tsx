// Structure from shadcn/ui new-york-v4 "switch" (fetched 2026-11-10); styles from the design system board.
import { Switch as SwitchPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.sw`: 34 × 20 track, border.strong off, primary on; 16px white knob moves 2px → 16px. */
function Switch({ className, ...props }: ComponentProps<typeof SwitchPrimitive.Root>) {
    return (
        <SwitchPrimitive.Root
            data-slot="switch"
            className={cn(
                'peer inline-flex h-5 w-[34px] shrink-0 items-center rounded-full bg-line-strong transition-colors duration-base',
                'data-[state=checked]:bg-primary disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        >
            <SwitchPrimitive.Thumb
                data-slot="switch-thumb"
                className="pointer-events-none block size-4 translate-x-0.5 rounded-full bg-surface shadow-sm transition-transform duration-base data-[state=checked]:translate-x-4"
            />
        </SwitchPrimitive.Root>
    );
}

export { Switch };
