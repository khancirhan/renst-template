// Structure from shadcn/ui new-york-v4 "input-group" (fetched 2026-11-10); styles from the design system board.
// The board's input group ("Salary · input group"): one filled box, addons split off by a 1px rule.
// Only inline addons: the board shows no block-start/block-end layout.
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { Button, type ButtonProps } from './button';
import { fieldBox } from './input';

function InputGroup({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="input-group"
            role="group"
            className={cn(fieldBox({ size: 'md' }), 'relative overflow-hidden has-[>textarea]:h-auto', className)}
            {...props}
        />
    );
}

const inputGroupAddonVariants = cva(
    'flex h-full shrink-0 cursor-text items-center gap-1.5 px-2.5 text-fg-muted select-none [&_svg]:size-[15px]',
    {
        variants: {
            align: {
                'inline-start': 'order-first border-r border-line',
                'inline-end': 'order-last border-l border-line',
            },
        },
        defaultVariants: { align: 'inline-start' },
    },
);

function InputGroupAddon({
    className,
    align = 'inline-start',
    ...props
}: ComponentProps<'div'> & VariantProps<typeof inputGroupAddonVariants>) {
    return (
        <div
            role="group"
            data-slot="input-group-addon"
            data-align={align}
            className={cn(inputGroupAddonVariants({ align }), className)}
            onClick={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                e.currentTarget.parentElement?.querySelector<HTMLElement>('input, textarea')?.focus();
            }}
            {...props}
        />
    );
}

function InputGroupButton({ variant = 'ghost', size = 'sm', className, ...props }: ButtonProps) {
    return (
        <Button
            data-slot="input-group-button"
            variant={variant}
            size={size}
            className={cn('mx-1 hover:bg-field-hover', className)}
            {...props}
        />
    );
}

function InputGroupText({ className, ...props }: ComponentProps<'span'>) {
    return <span className={cn('flex items-center gap-1.5 text-fg-muted', className)} {...props} />;
}

function InputGroupInput({ className, ...props }: ComponentProps<'input'>) {
    return (
        <input
            data-slot="input-group-control"
            className={cn(
                'h-full min-w-0 flex-1 bg-transparent px-3 outline-none placeholder:text-fg-hint disabled:cursor-not-allowed',
                className,
            )}
            {...props}
        />
    );
}

function InputGroupTextarea({ className, ...props }: ComponentProps<'textarea'>) {
    return (
        <textarea
            data-slot="input-group-control"
            className={cn(
                'min-h-[76px] flex-1 resize-none bg-transparent px-3 py-[9px] leading-[1.45] outline-none placeholder:text-fg-hint',
                className,
            )}
            {...props}
        />
    );
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea };
