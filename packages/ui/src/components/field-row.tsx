import { Check, Copy, Lock } from 'lucide-react';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { cn } from '../lib/cn';

/**
 * Label-left, value-right row for detail screens. Not on the board yet. Rows split by 1px border.subtle,
 * 10px vertical padding; label muted, value `semibold`. Four states, checked in order: withheld
 * (`lockedReason`, a neutral pill: never silence), empty (an em dash, plus `onAdd`), filled, filled with copy.
 */
function FieldRow({
    className,
    label,
    value,
    sub,
    copyValue,
    lockedReason,
    onAdd,
    addLabel = '+ Add',
    ...props
}: Omit<ComponentProps<'div'>, 'children'> & {
    label: ReactNode;
    value?: ReactNode;
    /** A second reading of the same field, smaller and muted (the age beside a date of birth). */
    sub?: ReactNode;
    /** Plain text for the clipboard (phone numbers, reference codes); adds a copy button. */
    copyValue?: string;
    /** The value is withheld; this is the reason ("Not needed for your role"). */
    lockedReason?: ReactNode;
    onAdd?: () => void;
    addLabel?: ReactNode;
}) {
    const isEmpty = value === null || value === undefined || value === '';

    return (
        <div
            data-slot="field-row"
            className={cn(
                'flex items-baseline justify-between gap-4 border-b border-line-subtle py-2.5 last:border-b-0',
                className,
            )}
            {...props}
        >
            <span className="shrink-0 text-fg-muted">{label}</span>
            {lockedReason ? (
                <span className="inline-flex h-badge items-center gap-[5px] rounded-xs bg-neutral-bg px-2 text-caption text-neutral-fg">
                    <Lock aria-hidden="true" className="size-3" />
                    {lockedReason}
                </span>
            ) : isEmpty ? (
                <span className="flex items-baseline gap-2">
                    <span aria-hidden="true" className="text-fg-hint">
                        —
                    </span>
                    <span className="sr-only">Not recorded</span>
                    {onAdd && (
                        <button
                            type="button"
                            onClick={onAdd}
                            className="cursor-pointer text-caption font-medium text-fg-link hover:underline"
                        >
                            {addLabel}
                        </button>
                    )}
                </span>
            ) : (
                <span className="flex min-w-0 flex-wrap items-baseline justify-end gap-x-2 gap-y-0.5">
                    <span className="text-end font-semibold whitespace-pre-line text-fg tabular">{value}</span>
                    {copyValue && <CopyButton value={copyValue} label={label} />}
                    {sub && <span className="text-caption text-fg-muted">{sub}</span>}
                </span>
            )}
        </div>
    );
}

/** 20px chip; turns into a tick for a moment instead of firing a toast. */
function CopyButton({ value, label }: { value: string; label: ReactNode }) {
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
        } catch {
            // Clipboard denied (insecure origin, policy): the value is still on screen to select.
        }
    };

    return (
        <button
            type="button"
            onClick={copy}
            aria-label={copied ? 'Copied' : `Copy ${typeof label === 'string' ? label.toLowerCase() : 'value'}`}
            className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center self-center rounded-xs border border-line bg-surface text-fg-muted transition-colors duration-fast hover:bg-field hover:text-fg"
        >
            {copied ? <Check className="size-3 text-success-dot" /> : <Copy className="size-3" />}
        </button>
    );
}

export { FieldRow };
