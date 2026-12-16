import { X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { IconButton } from './icon-button';

const widths = {
    confirm: 'w-modal-confirm',
    form: 'w-modal-form',
    wide: 'w-modal-wide',
    wizard: 'w-modal-wizard h-modal-wizard-height',
} as const;

export interface ModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    /** Line under the title, e.g. "Visible to everyone in this workspace". */
    subtitle?: ReactNode;
    /** 480 / 560 / 720px, or 880 × 680px for a multi-step dialog. */
    size?: keyof typeof widths;
    /** Right side: Cancel then the primary. Use `footerStart` for a danger text button or a note. */
    footer?: ReactNode;
    footerStart?: ReactNode;
    /** A fixed band between the header and the scrolling body: a wizard's step bar. */
    band?: ReactNode;
    children: ReactNode;
    /**
     * Called before closing by ×, Esc or the backdrop. Return false to keep it open,
     * e.g. after asking about unsaved edits.
     */
    onBeforeClose?: () => boolean;
    /** Stack above another modal (a confirm opened from inside a modal). */
    nested?: boolean;
    className?: string;
}

/**
 * Every create, edit and confirm flow; never a drawer.
 * Focus goes in on open and back to the trigger on close (Radix Dialog).
 */
export function Modal({
    open,
    onOpenChange,
    title,
    subtitle,
    size = 'form',
    footer,
    footerStart,
    band,
    children,
    onBeforeClose,
    nested = false,
    className,
}: ModalProps) {
    const handleOpenChange = (next: boolean) => {
        if (!next && onBeforeClose && !onBeforeClose()) return;
        onOpenChange(next);
    };
    return (
        <Dialog.Root open={open} onOpenChange={handleOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay
                    className={cn(
                        'fixed inset-0 bg-overlay duration-base',
                        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
                        nested ? 'z-(--ds-z-confirm-backdrop)' : 'z-(--ds-z-modal-backdrop)',
                    )}
                />
                <Dialog.Content
                    // A toast floats above the modal; clicking its action (Undo) mustn't close the modal.
                    onInteractOutside={(e) => {
                        if ((e.target as Element | null)?.closest?.('[data-sonner-toaster]')) e.preventDefault();
                    }}
                    className={cn(
                        'fixed top-1/2 left-1/2 flex max-h-[calc(100%-48px)] max-w-[calc(100%-16px)] -translate-x-1/2 -translate-y-1/2 flex-col',
                        'overflow-hidden rounded-lg border border-line bg-surface shadow-lg outline-none duration-base',
                        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
                        nested ? 'z-(--ds-z-confirm)' : 'z-(--ds-z-modal)',
                        widths[size],
                        className,
                    )}
                >
                    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 pt-4 pb-3">
                        <div className="flex flex-1 flex-col gap-0.5">
                            <Dialog.Title className="m-0 text-[16px] leading-snug font-semibold">{title}</Dialog.Title>
                            {subtitle ? (
                                <Dialog.Description className="m-0 text-fg-muted">{subtitle}</Dialog.Description>
                            ) : (
                                <Dialog.Description className="sr-only">
                                    {typeof title === 'string' ? title : 'Dialog'}
                                </Dialog.Description>
                            )}
                        </div>
                        <Dialog.Close asChild>
                            <IconButton
                                label="Close"
                                size="sm"
                                variant="outline"
                                className="border-line shadow-none"
                                icon={<X strokeWidth={2} />}
                            />
                        </Dialog.Close>
                    </header>

                    {band && <div className="shrink-0 border-b border-line px-5 pt-3.5 pb-3">{band}</div>}

                    <div className="min-h-0 flex-1 overflow-auto px-5 py-4">{children}</div>

                    {(footer || footerStart) && (
                        <footer className="flex shrink-0 items-center gap-2 border-t border-line px-5 py-3">
                            {footerStart}
                            <span className="flex-1" />
                            {footer}
                        </footer>
                    )}
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
