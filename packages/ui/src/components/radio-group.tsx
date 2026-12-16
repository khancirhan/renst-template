// Structure from shadcn/ui new-york-v4 "radio-group" (fetched 2026-11-10); styles from the design system board.
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function RadioGroup({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Root>) {
    return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-2', className)} {...props} />;
}

/** Board `.rd`: 16px circle, 1.5px border.strong; selected has a primary border and an 8px primary dot. */
function RadioGroupItem({ className, ...props }: ComponentProps<typeof RadioGroupPrimitive.Item>) {
    return (
        <RadioGroupPrimitive.Item
            data-slot="radio-group-item"
            className={cn(
                'peer inline-flex size-4 shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-strong bg-surface',
                'data-[state=checked]:border-primary aria-invalid:border-invalid disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        >
            <RadioGroupPrimitive.Indicator
                data-slot="radio-group-indicator"
                className="size-2 rounded-full bg-primary"
            />
        </RadioGroupPrimitive.Item>
    );
}

export { RadioGroup, RadioGroupItem };
