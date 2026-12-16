import { type FormEvent, type ReactNode, useId } from 'react';
import { cn } from '../lib/cn';
import { Button } from './button';
import { Modal, type ModalProps } from './modal';

export interface FormDialogProps extends Omit<ModalProps, 'footer' | 'children'> {
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    /** Primary button label: "Send invite", "Save changes". */
    submitLabel: string;
    cancelLabel?: string;
    /** Spinner on the primary; blocks a second submit. */
    loading?: boolean;
    submitDisabled?: boolean;
    children: ReactNode;
}

/**
 * A create or edit form in our Modal ("Add item"):
 * fields in the body, Cancel + primary in the footer. Enter submits; the primary is a real submit button.
 */
export function FormDialog({
    onSubmit,
    submitLabel,
    cancelLabel = 'Cancel',
    loading = false,
    submitDisabled = false,
    children,
    onOpenChange,
    ...modal
}: FormDialogProps) {
    const formId = useId();
    return (
        <Modal
            {...modal}
            onOpenChange={onOpenChange}
            footer={
                <>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        {cancelLabel}
                    </Button>
                    <Button type="submit" form={formId} variant="primary" loading={loading} disabled={submitDisabled}>
                        {submitLabel}
                    </Button>
                </>
            }
        >
            <form
                id={formId}
                noValidate
                className="flex flex-col gap-3.5"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (!loading) onSubmit(e);
                }}
            >
                {children}
            </form>
        </Modal>
    );
}

/** A titled group of fields inside a FormDialog. */
export function FormDialogSection({
    title,
    description,
    className,
    children,
}: {
    title: ReactNode;
    description?: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    return (
        <section className={cn('flex flex-col gap-2.5', className)}>
            <div className="flex flex-col gap-0.5">
                <h3 className="m-0 text-body font-semibold text-fg">{title}</h3>
                {description && <p className="m-0 text-caption text-fg-muted">{description}</p>}
            </div>
            {children}
        </section>
    );
}
