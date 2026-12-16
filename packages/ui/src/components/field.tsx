// Structure from shadcn/ui new-york-v4 "field" (fetched 2026-11-10); styles from the design system board.
// Board: label 12px medium, 6px to the control, helper or error 12px 5px below it.
// Required "*" and "· optional" are FieldLabel children.
import { cva, type VariantProps } from 'class-variance-authority';
import { type ComponentProps, type ReactNode, useMemo } from 'react';
import { cn } from '../lib/cn';
import { Label } from './label';
import { Separator } from './separator';

function FieldSet({ className, ...props }: ComponentProps<'fieldset'>) {
    return (
        <fieldset
            data-slot="field-set"
            className={cn('m-0 flex min-w-0 flex-col gap-2 border-0 p-0', className)}
            {...props}
        />
    );
}

function FieldLegend({
    className,
    variant = 'legend',
    ...props
}: ComponentProps<'legend'> & { variant?: 'legend' | 'label' }) {
    return (
        <legend
            data-slot="field-legend"
            data-variant={variant}
            className={cn(
                'mb-1.5 p-0',
                'data-[variant=legend]:text-heading data-[variant=legend]:font-semibold data-[variant=legend]:text-fg',
                'data-[variant=label]:text-caption data-[variant=label]:font-medium data-[variant=label]:text-fg-body',
                className,
            )}
            {...props}
        />
    );
}

function FieldGroup({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="field-group" className={cn('flex w-full flex-col gap-4', className)} {...props} />;
}

const fieldVariants = cva('group/field flex min-w-0', {
    variants: {
        orientation: {
            vertical: 'flex-col gap-1.5',
            // A checkbox, radio or switch with its label on the right (board `.opt`).
            horizontal: 'flex-row items-center gap-2',
        },
    },
    defaultVariants: { orientation: 'vertical' },
});

function Field({
    className,
    orientation = 'vertical',
    ...props
}: ComponentProps<'div'> & VariantProps<typeof fieldVariants>) {
    return (
        <div
            role="group"
            data-slot="field"
            data-orientation={orientation}
            className={cn(fieldVariants({ orientation }), className)}
            {...props}
        />
    );
}

function FieldContent({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="field-content"
            className={cn('flex flex-1 flex-col gap-px leading-snug', className)}
            {...props}
        />
    );
}

function FieldLabel({ className, ...props }: ComponentProps<typeof Label>) {
    return (
        <Label
            data-slot="field-label"
            className={cn(
                'block w-fit',
                // Next to a checkbox, radio or switch the label reads as an option: 13px regular.
                'group-data-[orientation=horizontal]/field:text-body group-data-[orientation=horizontal]/field:font-normal group-data-[orientation=horizontal]/field:text-fg',
                className,
            )}
            {...props}
        />
    );
}

function FieldTitle({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="field-title" className={cn('w-fit font-medium text-fg', className)} {...props} />;
}

function FieldDescription({ className, ...props }: ComponentProps<'p'>) {
    return (
        <p
            data-slot="field-description"
            className={cn('m-0 -mt-px text-caption text-fg-muted', className)}
            {...props}
        />
    );
}

function FieldSeparator({ children, className, ...props }: ComponentProps<'div'> & { children?: ReactNode }) {
    return (
        <div data-slot="field-separator" className={cn('relative h-5 text-caption', className)} {...props}>
            <Separator className="absolute inset-0 top-1/2" />
            {children && <span className="relative mx-auto block w-fit bg-surface px-2 text-fg-muted">{children}</span>}
        </div>
    );
}

/** Replaces FieldDescription when there's an error. Give it an id and point the control's aria-describedby at it. */
function FieldError({
    className,
    children,
    errors,
    ...props
}: ComponentProps<'div'> & { errors?: Array<{ message?: string } | undefined> }) {
    const content = useMemo(() => {
        if (children) return children;
        const unique = [...new Map((errors ?? []).map((e) => [e?.message, e])).values()].filter((e) => e?.message);
        if (!unique.length) return null;
        if (unique.length === 1) return unique[0]?.message;
        return (
            <ul className="m-0 ml-4 flex list-disc flex-col gap-1 p-0">
                {unique.map((e) => (
                    <li key={e?.message}>{e?.message}</li>
                ))}
            </ul>
        );
    }, [children, errors]);
    if (!content) return null;
    return (
        <div
            role="alert"
            data-slot="field-error"
            className={cn('-mt-px text-caption text-fg-danger', className)}
            {...props}
        >
            {content}
        </div>
    );
}

/** The board's red "*" for a FieldLabel. The control itself gets `required`. */
function FieldRequired() {
    return (
        <span className="text-fg-danger" aria-hidden="true">
            *
        </span>
    );
}

/** The board's "· optional" for a FieldLabel. */
function FieldOptional() {
    return <span className="font-normal text-fg-muted">· optional</span>;
}

export {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldOptional,
    FieldRequired,
    FieldSeparator,
    FieldSet,
    FieldTitle,
};
