import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { type ButtonHTMLAttributes, forwardRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Spinner } from './spinner';

export const buttonVariants = cva(
    [
        'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent',
        'font-medium leading-none transition-colors duration-fast select-none',
        'disabled:opacity-45 disabled:pointer-events-none aria-busy:pointer-events-none aria-busy:opacity-80',
        'focus-visible:outline-none focus-visible:shadow-focus',
        '[&_svg]:shrink-0',
    ],
    {
        variants: {
            variant: {
                primary: 'bg-primary text-fg-on-primary hover:bg-primary-hover active:bg-primary-active',
                secondary: 'bg-field text-fg hover:bg-field-hover',
                outline: 'bg-surface border-line-strong text-fg-body shadow-sm hover:bg-subtle active:bg-field',
                ghost: 'bg-transparent text-fg-body hover:bg-field',
                danger: 'bg-danger text-white hover:bg-danger-hover',
                /** Destructive first step (e.g. "Remove from workspace" in a modal footer). Never filled. */
                'danger-ghost': 'bg-transparent text-fg-danger hover:bg-danger-subtle',
                link: 'h-auto! px-0! border-0 bg-transparent font-medium text-primary underline-offset-3 hover:underline hover:text-primary-hover',
            },
            size: {
                sm: 'h-control-sm px-2.5 text-[12.5px] [&_svg]:size-[13px]',
                md: 'h-control-md px-3 text-body [&_svg]:size-[15px]',
                lg: 'h-control-lg px-4 text-[14px] [&_svg]:size-[15px]',
                xl: 'h-control-xl px-4 text-[15px] font-semibold [&_svg]:size-[17px]',
                /** Mobile app sizes. */
                'app-sm': 'h-control-app-sm px-3 text-[13px] [&_svg]:size-4',
                'app-md': 'h-control-app-md px-4 text-[14px] [&_svg]:size-[18px]',
                'app-lg': 'h-control-app-lg px-4 text-[15px] [&_svg]:size-[18px]',
            },
            fullWidth: { true: 'w-full' },
        },
        // Mobile: filled app buttons are 600; outline and ghost stay 500.
        compoundVariants: [
            {
                variant: ['primary', 'danger'],
                size: ['app-sm', 'app-md', 'app-lg'],
                className: 'font-semibold',
            },
        ],
        defaultVariants: { variant: 'outline', size: 'md' },
    },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    /** Icon before the label. */
    icon?: ReactNode;
    /** Icon after the label (chevrons only). */
    iconRight?: ReactNode;
    /** Shows a spinner in place of the icon, keeps the label, and blocks clicks. */
    loading?: boolean;
    /** Render the child element (e.g. a router <Link>) with button styles. */
    asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        className,
        variant,
        size,
        fullWidth,
        icon,
        iconRight,
        loading = false,
        disabled,
        asChild = false,
        type,
        children,
        ...rest
    },
    ref,
) {
    const Comp = asChild ? Slot.Root : 'button';
    const lead = loading ? <Spinner size={size === 'sm' ? 13 : 15} /> : icon;
    return (
        <Comp
            ref={ref}
            type={asChild ? undefined : (type ?? 'button')}
            className={cn(buttonVariants({ variant, size, fullWidth }), className)}
            disabled={asChild ? undefined : disabled || loading}
            aria-busy={loading || undefined}
            {...rest}
        >
            {lead}
            <Slot.Slottable>{children}</Slot.Slottable>
            {iconRight}
        </Comp>
    );
});
