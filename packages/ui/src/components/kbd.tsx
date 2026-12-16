import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.kbd`: a keyboard hint, e.g. the "/" in the search field. */
function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
    return (
        <kbd
            data-slot="kbd"
            className={cn(
                'inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-line-strong bg-surface px-[5px] font-sans text-[11px] text-fg-muted select-none',
                className,
            )}
            {...props}
        />
    );
}

export { Kbd };
