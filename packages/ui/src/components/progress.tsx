// Structure from shadcn/ui new-york-v4 "progress" (fetched 2026-11-10); styles from the design system board.
import { Progress as ProgressPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

/**
 * Board `.prog`: 6px track, primary fill; 85%+ turns
 * chart.near-full and 100% chart.full. Always write the figure beside it ("32 / 40").
 */
function Progress({ className, value, max = 100, ...props }: ComponentProps<typeof ProgressPrimitive.Root>) {
    const pct = Math.min(100, Math.max(0, ((value ?? 0) / max) * 100));
    return (
        <ProgressPrimitive.Root
            data-slot="progress"
            value={value}
            max={max}
            className={cn('relative h-1.5 w-full overflow-hidden rounded-full bg-chart-track', className)}
            {...props}
        >
            <ProgressPrimitive.Indicator
                data-slot="progress-indicator"
                className={cn(
                    'h-full rounded-full transition-[width] duration-base',
                    pct >= 100 ? 'bg-chart-full' : pct >= 85 ? 'bg-chart-near-full' : 'bg-primary',
                )}
                style={{ width: `${pct}%` }}
            />
        </ProgressPrimitive.Root>
    );
}

/**
 * Board "Bars in tables": one colour (primary) on a chart.track track, 8px tall with 4px corners
 * (10px in a breakdown: pass `className="h-2.5"`). No threshold colours. Write the figure beside it.
 */
function BarMeter({ className, value, max = 100, ...props }: ComponentProps<typeof ProgressPrimitive.Root>) {
    const pct = Math.min(100, Math.max(0, ((value ?? 0) / max) * 100));
    return (
        <ProgressPrimitive.Root
            data-slot="bar-meter"
            value={value}
            max={max}
            className={cn('relative h-2 w-full overflow-hidden rounded-[4px] bg-chart-track', className)}
            {...props}
        >
            <ProgressPrimitive.Indicator
                data-slot="bar-meter-indicator"
                className="h-full rounded-[4px] bg-primary"
                style={{ width: `${pct}%` }}
            />
        </ProgressPrimitive.Root>
    );
}

export { BarMeter, Progress };
