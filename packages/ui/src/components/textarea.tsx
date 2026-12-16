import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board "Note · textarea": the filled field, 76px tall, 9px 12px padding, no resize handle. */
function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    return (
        <textarea
            data-slot="textarea"
            className={cn(
                'block min-h-[76px] w-full resize-none rounded-sm border border-transparent bg-field px-3 py-[9px] text-body leading-[1.45] text-fg outline-none placeholder:text-fg-hint',
                'transition-[background-color,border-color,box-shadow] duration-base',
                // hover grey only at rest: focused and invalid stay white
                'hover:not-focus:not-aria-invalid:bg-field-hover',
                'focus:border-focus focus:bg-surface focus:shadow-focus',
                'aria-invalid:border-invalid aria-invalid:bg-surface aria-invalid:focus:shadow-focus-invalid',
                'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-field',
                className,
            )}
            {...props}
        />
    );
}

export { Textarea };
