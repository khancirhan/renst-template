import { type ComponentProps, type ReactNode, useId } from 'react';
import { cn } from '../lib/cn';
import { Switch } from './switch';

export interface SwitchRowProps extends Omit<ComponentProps<typeof Switch>, 'children'> {
    label: ReactNode;
    /** One line under the label. Change it with the state ("They can sign in…" / "Suspended: …"). */
    hint?: ReactNode;
    /** `divider` for a list of settings on a page; `boxed` (bordered box) for a switch inside a form modal. */
    variant?: 'divider' | 'boxed';
}

/**
 * An on/off setting: label and hint on the left,
 * Switch on the right, a divider below (or a bordered box in a modal). The whole row is the hit area (a <label> for the switch).
 */
export function SwitchRow({ label, hint, variant = 'divider', id, className, ...props }: SwitchRowProps) {
    const auto = useId();
    const switchId = id ?? auto;
    const hintId = `${switchId}-hint`;
    return (
        <label
            htmlFor={switchId}
            data-slot="switch-row"
            className={cn(
                'flex cursor-pointer items-center gap-3 py-2.5 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50',
                variant === 'boxed' ? 'rounded-md border border-line px-3' : 'border-b border-line',
                className,
            )}
        >
            <span className="flex flex-1 flex-col gap-px">
                <span className="font-medium text-fg">{label}</span>
                {hint && (
                    <span id={hintId} className="text-caption text-fg-muted">
                        {hint}
                    </span>
                )}
            </span>
            <Switch id={switchId} aria-describedby={hint ? hintId : undefined} {...props} />
        </label>
    );
}
