// Structure from shadcn/ui new-york-v4 "checkbox" (fetched 2026-11-10); styles from the design system board.
import { Check, Minus } from 'lucide-react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.cb`: 16px, 4px corners, 1.5px border.strong; checked or partial fills primary. `checked` takes `'indeterminate'`. */
function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
    return (
        <CheckboxPrimitive.Root
            data-slot="checkbox"
            className={cn(
                'group/checkbox peer inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] border-line-strong bg-surface text-fg-on-primary',
                'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
                'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
                'aria-invalid:border-invalid disabled:cursor-not-allowed disabled:opacity-50',
                className,
            )}
            {...props}
        >
            <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" className="flex">
                <Check className="size-2.5 group-data-[state=indeterminate]/checkbox:hidden" strokeWidth={3.5} />
                <Minus className="hidden size-2.5 group-data-[state=indeterminate]/checkbox:block" strokeWidth={3.5} />
            </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>
    );
}

export { Checkbox };
