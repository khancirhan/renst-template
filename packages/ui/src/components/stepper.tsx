import { Minus, Plus } from 'lucide-react';
import { cn } from '../lib/cn';
import { IconButton } from './icon-button';

export interface StepperProps {
    value: number;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    /** Names the value for screen readers, e.g. "Max per day". */
    label?: string;
    disabled?: boolean;
    className?: string;
}

/** Board "Max per day 18": − value + in one filled 34px box; the buttons stop at min and max. */
export function Stepper({
    value,
    onChange,
    min = 0,
    max = Number.POSITIVE_INFINITY,
    label,
    disabled,
    className,
}: StepperProps) {
    return (
        <div
            data-slot="stepper"
            role="group"
            aria-label={label}
            className={cn(
                'inline-flex h-control-md items-center rounded-sm bg-field',
                disabled && 'opacity-50',
                className,
            )}
        >
            <IconButton
                label="Decrease"
                icon={<Minus strokeWidth={2} />}
                className="hover:bg-field-hover"
                disabled={disabled || value <= min}
                onClick={() => onChange(Math.max(min, value - 1))}
            />
            <output aria-live="polite" className="min-w-7 text-center font-semibold text-fg tabular">
                {value}
            </output>
            <IconButton
                label="Increase"
                icon={<Plus strokeWidth={2} />}
                className="hover:bg-field-hover"
                disabled={disabled || value >= max}
                onClick={() => onChange(Math.min(max, value + 1))}
            />
        </div>
    );
}
