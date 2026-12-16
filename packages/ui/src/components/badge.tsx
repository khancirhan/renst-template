import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/**
 * Board `.bdg`: 22px, 6px corners, 12px medium.
 * Variant names are the board's labels; statuses map onto them (Booked → primary, In consult → solid…).
 */
const badgeVariants = cva(
    'inline-flex shrink-0 items-center gap-[5px] rounded-xs px-2 text-caption leading-none font-medium whitespace-nowrap [&>svg]:size-3',
    {
        variants: {
            variant: {
                neutral: 'bg-neutral-bg text-neutral-fg',
                primary: 'bg-selected text-fg-selected',
                solid: 'bg-primary text-fg-on-primary',
                outline: 'border border-line-strong bg-surface text-fg-body',
                success: 'bg-success-bg text-success-dot',
                warning: 'bg-warning-bg text-warning-dot',
                danger: 'bg-danger-bg text-fg-danger',
                /** "Uses the app" only (accent purple is reserved for it). */
                purple: 'bg-accent-purple-bg text-accent-purple-fg',
            },
            size: {
                md: 'h-badge',
                /** Change badges in stat tiles. */
                sm: 'h-5 px-1.5',
            },
        },
        defaultVariants: { variant: 'neutral', size: 'md' },
    },
);

interface BadgeProps extends ComponentProps<'span'>, VariantProps<typeof badgeVariants> {
    /** Status badges always have the dot; category badges never do. */
    dot?: boolean;
    asChild?: boolean;
}

function Badge({ className, variant, size, dot = false, asChild = false, children, ...props }: BadgeProps) {
    const Comp = asChild ? Slot.Root : 'span';
    return (
        <Comp
            data-slot="badge"
            data-variant={variant ?? 'neutral'}
            className={cn(badgeVariants({ variant, size }), className)}
            {...props}
        >
            {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
            <Slot.Slottable>{children}</Slot.Slottable>
        </Comp>
    );
}

export { Badge, type BadgeProps, badgeVariants };
