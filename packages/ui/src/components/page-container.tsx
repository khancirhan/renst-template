import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/**
 * The content area under the PageHeader: `bg.page`, 10px padding,
 * 10px gaps between cards, scrolls on its own so the TopBar and PageHeader stay put.
 */
function PageContainer({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="page-container"
            className={cn('flex min-h-0 flex-1 flex-col gap-2.5 overflow-auto bg-page p-2.5', className)}
            {...props}
        />
    );
}

export { PageContainer };
