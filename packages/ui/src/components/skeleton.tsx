import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/** Board `.sk`: a field-grey block with 6px corners. Size it with width/height classes. */
function Skeleton({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="skeleton" className={cn('animate-pulse rounded-xs bg-field', className)} {...props} />;
}

export { Skeleton };
