import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/**
 * Board `.alert`: inline, 8px corners, 10px 12px, 16px icon.
 * Write it as icon + AlertDescription, with an optional AlertTitle lead inside the description.
 */
const alertVariants = cva(
    'flex items-start gap-2.5 rounded-sm border px-3 py-2.5 leading-[1.45] [&>svg]:mt-px [&>svg]:size-4 [&>svg]:shrink-0',
    {
        variants: {
            variant: {
                info: 'border-info-border bg-info-bg text-info-fg',
                success: 'border-success-border bg-success-bg text-success-dot',
                warning: 'border-warning-border bg-warning-bg text-warning-dot',
                danger: 'border-danger-border bg-danger-bg text-fg-danger',
            },
        },
        defaultVariants: { variant: 'info' },
    },
);

function Alert({ className, variant, ...props }: ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
    return <div data-slot="alert" role="alert" className={cn(alertVariants({ variant }), className)} {...props} />;
}

/** The bold lead: "This name is already taken". */
function AlertTitle({ className, ...props }: ComponentProps<'b'>) {
    return <b data-slot="alert-title" className={cn('font-semibold', className)} {...props} />;
}

function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="alert-description" className={cn('min-w-0 flex-1', className)} {...props} />;
}

export { Alert, AlertDescription, AlertTitle };
