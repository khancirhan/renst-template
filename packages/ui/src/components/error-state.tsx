import { AlertTriangle } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Button } from './button';
import { Empty, EmptyContent, EmptyDescription, EmptyMedia, EmptyTitle } from './empty-state';

/** What a section shows when its read failed: the empty-state box with a warning icon and an explicit retry. */
function ErrorState({
    title = 'Something went wrong',
    description = "The request didn't go through. Try again.",
    onRetry,
    retryLabel = 'Try again',
    ...props
}: ComponentProps<'div'> & { title?: string; description?: string; onRetry?: () => void; retryLabel?: string }) {
    return (
        <Empty data-slot="error-state" role="alert" {...props}>
            <EmptyMedia className="bg-warning-bg text-warning-dot">
                <AlertTriangle strokeWidth={1.8} />
            </EmptyMedia>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
            {onRetry && (
                <EmptyContent>
                    <Button size="sm" onClick={onRetry}>
                        {retryLabel}
                    </Button>
                </EmptyContent>
            )}
        </Empty>
    );
}

export { ErrorState };
