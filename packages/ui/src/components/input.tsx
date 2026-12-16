import { cva } from 'class-variance-authority';
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn';

/** The filled box shared by Input and InputGroup. The invalid look keys off the control's aria-invalid. */
export const fieldBox = cva(
    [
        'flex w-full items-center rounded-sm border border-transparent bg-field text-fg',
        'transition-[background-color,border-color,box-shadow] duration-base',
        // hover grey only at rest: focused and invalid stay white
        'hover:not-focus-within:not-has-[[aria-invalid=true]]:bg-field-hover',
        'focus-within:bg-surface focus-within:border-focus focus-within:shadow-focus',
        'has-[[aria-invalid=true]]:bg-surface has-[[aria-invalid=true]]:border-invalid',
        'has-[[aria-invalid=true]]:focus-within:shadow-focus-invalid',
        'has-[:disabled]:opacity-50 has-[:disabled]:hover:bg-field',
    ],
    {
        variants: {
            size: {
                sm: 'h-control-sm text-[12.5px]',
                md: 'h-control-md text-body',
                lg: 'h-control-lg text-[14px]',
                xl: 'h-control-xl text-[15px]',
                /** Mobile app text field: 48px, 16px text so iOS doesn't zoom. */
                app: 'h-control-app-lg text-[16px]',
            },
        },
        defaultVariants: { size: 'md' },
    },
);

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'app';
    /** Icon inside on the left (e.g. search). */
    leftIcon?: ReactNode;
    /** Anything inside on the right: a unit, a clear button, a search icon. */
    rightSlot?: ReactNode;
    /** Class for the outer box; `className` goes on the <input>. */
    boxClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { size = 'md', leftIcon, rightSlot, boxClassName, className, ...rest },
    ref,
) {
    return (
        <div className={cn(fieldBox({ size }), boxClassName)}>
            {leftIcon && (
                <span className="flex pl-3 text-fg-muted [&_svg]:size-[15px]" aria-hidden="true">
                    {leftIcon}
                </span>
            )}
            <input
                ref={ref}
                className={cn(
                    'h-full min-w-0 flex-1 rounded-[inherit] bg-transparent px-3 outline-none placeholder:text-fg-hint',
                    'disabled:cursor-not-allowed',
                    leftIcon && 'pl-2',
                    rightSlot && 'pr-2',
                    className,
                )}
                {...rest}
            />
            {rightSlot && <span className="flex pr-3 text-fg-muted [&_svg]:size-[15px]">{rightSlot}</span>}
        </div>
    );
});
