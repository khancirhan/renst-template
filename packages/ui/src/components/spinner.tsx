import { cn } from '../lib/cn';

export interface SpinnerProps {
    size?: number;
    className?: string;
    /** Read out by screen readers. Omit when the surrounding control already says it's busy. */
    label?: string;
}

/** Ring spinner in currentColor. Pulses instead of spinning when the person prefers reduced motion. */
export function Spinner({ size = 16, className, label }: SpinnerProps) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            role={label ? 'status' : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : true}
            className={cn('shrink-0 animate-spin motion-reduce:animate-pulse', className)}
            style={{ animationDuration: '0.8s' }}
        >
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
            <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
    );
}
