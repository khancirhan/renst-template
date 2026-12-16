import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';
import { IconButton } from './icon-button';

export interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** The question: "Remove Jane Doe from this workspace?" */
    title: ReactNode;
    /** One or two sentences on exactly what happens. */
    body: ReactNode;
    /** `danger` for destructive actions (red icon and button), `warning` when something blocks the action. */
    tone?: 'danger' | 'warning';
    /** The action. Omit when it isn't allowed: the dialog then only explains and offers `cancelLabel` (e.g. "OK"). */
    confirmLabel?: string;
    onConfirm?: () => void;
    /** A safer alternative: "Suspend instead", "Turn off instead". */
    alternative?: { label: string; onClick: () => void; loading?: boolean };
    cancelLabel?: string;
    loading?: boolean;
    /** Opened from inside another Modal. */
    nested?: boolean;
    icon?: ReactNode;
}

/** For decisions that can't be undone or affect other records. */
export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    body,
    tone = 'danger',
    confirmLabel,
    onConfirm,
    alternative,
    cancelLabel = 'Cancel',
    loading = false,
    nested = false,
    icon,
}: ConfirmDialogProps) {
    const danger = tone === 'danger';
    return (
        <Dialog.Root open={open} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Overlay
                    className={cn(
                        'fixed inset-0 bg-overlay duration-base',
                        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0',
                        nested ? 'z-(--ds-z-confirm-backdrop)' : 'z-(--ds-z-modal-backdrop)',
                    )}
                />
                <Dialog.Content
                    role="alertdialog"
                    className={cn(
                        'fixed top-1/2 left-1/2 flex w-modal-confirm max-w-[calc(100%-16px)] -translate-x-1/2 -translate-y-1/2 flex-col',
                        'rounded-lg border border-line bg-surface shadow-lg outline-none duration-base',
                        'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                        'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
                        nested ? 'z-(--ds-z-confirm)' : 'z-(--ds-z-modal)',
                    )}
                >
                    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-5 pt-4 pb-3">
                        <Dialog.Title className="m-0 flex-1 text-[16px] leading-snug font-semibold">
                            {title}
                        </Dialog.Title>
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
                    <div className="flex items-start gap-3 px-5 py-4">
                        <span
                            className={cn(
                                'flex size-10 shrink-0 items-center justify-center rounded-full [&_svg]:size-[19px]',
                                danger ? 'bg-danger-bg text-fg-danger' : 'bg-warning-bg text-warning-dot',
                            )}
                            aria-hidden="true"
                        >
                            {icon ?? (danger ? <Trash2 strokeWidth={1.9} /> : <AlertTriangle strokeWidth={1.9} />)}
                        </span>
                        <Dialog.Description className="m-0 min-w-0 flex-1 self-center text-body leading-relaxed text-fg-secondary">
                            {body}
                        </Dialog.Description>
                    </div>
                    <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3">
                        <Dialog.Close asChild>
                            <Button variant="outline">{cancelLabel}</Button>
                        </Dialog.Close>
                        {alternative && (
                            <Button variant="outline" onClick={alternative.onClick} loading={alternative.loading}>
                                {alternative.label}
                            </Button>
                        )}
                        {confirmLabel && onConfirm && (
                            <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>
                                {confirmLabel}
                            </Button>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
