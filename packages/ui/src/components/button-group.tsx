// Structure from shadcn/ui new-york-v4 "button-group" (fetched 2026-11-10); styles from the design system board.
// Board "button group": one outlined 8px box (border.strong, shadow.sm) of ghost buttons split by 1px rules.
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function ButtonGroup({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            role="group"
            data-slot="button-group"
            className={cn(
                'inline-flex w-fit items-stretch overflow-hidden rounded-sm border border-line-strong bg-surface shadow-sm',
                '[&>*]:rounded-none [&>*]:border-0 [&>*:not(:first-child)]:border-l [&>*:not(:first-child)]:border-l-line-strong',
                className,
            )}
            {...props}
        />
    );
}

export { ButtonGroup };
