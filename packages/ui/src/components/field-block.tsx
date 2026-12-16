import type { ReactNode } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel, FieldRequired } from './field';

/**
 * Shorthand for the usual vertical field: label (with the red "*" when `required`), the control, then one
 * line, the error if there is one, otherwise the hint. Not on the board yet (it is the board's Form controls
 * field, composed). The messages get ids `<htmlFor>-error` and `<htmlFor>-hint`; point the control's
 * `aria-describedby` at whichever is showing and give it `aria-invalid` when there's an error.
 */
export function FieldBlock({
    label,
    htmlFor,
    required = false,
    hint,
    error,
    labelAddon,
    className,
    children,
}: {
    label: ReactNode;
    htmlFor: string;
    required?: boolean;
    hint?: ReactNode;
    error?: ReactNode;
    /** After the label: an "Edited" tag, a tooltip trigger. */
    labelAddon?: ReactNode;
    className?: string;
    children: ReactNode;
}) {
    return (
        <Field data-invalid={error ? true : undefined} className={className}>
            <FieldLabel htmlFor={htmlFor}>
                {label}
                {required && (
                    <>
                        {' '}
                        <FieldRequired />
                    </>
                )}
                {labelAddon && <span className="ml-1.5 inline-flex align-middle">{labelAddon}</span>}
            </FieldLabel>
            {children}
            {error ? (
                <FieldError id={`${htmlFor}-error`}>{error}</FieldError>
            ) : hint ? (
                <FieldDescription id={`${htmlFor}-hint`}>{hint}</FieldDescription>
            ) : null}
        </Field>
    );
}
