import { Dialog } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function Sheet(props: ComponentProps<typeof Dialog.Root>) {
    return <Dialog.Root data-slot="sheet" {...props} />;
}

function SheetTrigger(props: ComponentProps<typeof Dialog.Trigger>) {
    return <Dialog.Trigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: ComponentProps<typeof Dialog.Close>) {
    return <Dialog.Close data-slot="sheet-close" {...props} />;
}

type SheetContentProps = ComponentProps<typeof Dialog.Content> & {
    /** Only the bottom sheet exists. */
    side?: 'bottom';
} & ({ 'aria-label': string } | { 'aria-label'?: undefined });

/**
 * Mobile layouts only. Pass a `SheetTitle` or an `aria-label`.
 * Closes on Escape, the backdrop or a `SheetClose`; the 36 × 4 handle is a visual cue.
 */
function SheetContent({
    side = 'bottom',
    className,
    children,
    'aria-describedby': described,
    ...props
}: SheetContentProps) {
    return (
        <Dialog.Portal>
            <Dialog.Overlay
                data-slot="sheet-overlay"
                className="fixed inset-0 z-(--ds-z-modal-backdrop) bg-overlay duration-base data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
            />
            <Dialog.Content
                data-slot="sheet-content"
                data-side={side}
                aria-describedby={described}
                className={cn(
                    'fixed inset-x-0 bottom-0 z-(--ds-z-modal) flex max-h-[90%] flex-col gap-3.5 overflow-auto rounded-t-lg bg-surface px-4 pt-2 pb-[calc(20px+env(safe-area-inset-bottom))] outline-none duration-base',
                    'data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom',
                    className,
                )}
                {...props}
            >
                <span aria-hidden className="h-1 w-9 shrink-0 self-center rounded-xs bg-line-strong" />
                {children}
            </Dialog.Content>
        </Dialog.Portal>
    );
}

function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="sheet-header" className={cn('flex flex-col gap-1', className)} {...props} />;
}

function SheetTitle({ className, ...props }: ComponentProps<typeof Dialog.Title>) {
    return (
        <Dialog.Title data-slot="sheet-title" className={cn('m-0 text-[17px] font-semibold', className)} {...props} />
    );
}

export { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger };
