import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Badge } from './badge';

/**
 * Board "Stat tiles with change": one white strip, tiles split by 1px rules.
 */
function StatStrip({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="stat-strip"
            className={cn(
                'grid flex-none auto-cols-fr grid-flow-col divide-x divide-line overflow-hidden rounded-md border border-line bg-surface',
                className,
            )}
            {...props}
        />
    );
}

interface StatTileProps extends Omit<ComponentProps<'div'>, 'title' | 'onClick'> {
    label: ReactNode;
    /** Arrives formatted: "1,284", "61 · 4.5%", "$6,423". */
    value: ReactNode;
    /** "+8%", "+0.6 pts", or a short fact ("avg 15m"). */
    delta?: ReactNode;
    /** true → green, false → amber, undefined → neutral. The caller decides: for no-shows and waits, down is good. */
    deltaGood?: boolean;
    /** Muted note after the delta: "vs previous 7 days". */
    hint?: ReactNode;
    /** Standalone tile only: 32px icon square at the top right. */
    icon?: ReactNode;
    /**
     * In a StatStrip: the screen boards' KPI band. A 3px coloured bar,
     * 11.5px label, 19px value with `hint` beside it on one line. No delta.
     */
    accent?: 'primary' | 'purple' | 'success' | 'warning' | 'danger' | 'neutral';
    /** Accent tiles only: makes the tile a `<button aria-pressed>` that filters the list below. */
    onClick?: () => void;
    /** With `onClick`: this tile is the active filter. Announced only (`aria-pressed`); the tile doesn't change colour, the tabs show the selection. */
    pressed?: boolean;
}

const ACCENT = {
    primary: 'bg-primary',
    purple: 'bg-accent-purple-fg',
    success: 'bg-success-dot',
    warning: 'bg-chart-near-full',
    danger: 'bg-danger-dot',
    neutral: 'bg-line-strong',
} as const;

/** A KPI. On its own it's the board's "Card · stat card"; inside a StatStrip it's a compact tile. */
function StatTile({
    label,
    value,
    delta,
    deltaGood,
    hint,
    icon,
    accent,
    onClick,
    pressed,
    className,
    ...props
}: StatTileProps) {
    if (accent) {
        const Tag = onClick ? 'button' : 'div';
        return (
            <Tag
                data-slot="stat-tile"
                data-accent={accent}
                className={cn(
                    'flex min-w-0 items-center gap-[11px] px-3.5 py-[9px]',
                    onClick && 'cursor-pointer text-left transition-colors duration-fast hover:bg-subtle',
                    className,
                )}
                {...(onClick ? { type: 'button' as const, onClick, 'aria-pressed': pressed ?? false } : {})}
                {...(props as object)}
            >
                <span aria-hidden="true" className={cn('h-8 w-[3px] shrink-0 rounded-[2px]', ACCENT[accent])} />
                <span className="flex min-w-0 flex-col gap-px">
                    <span className="text-hint whitespace-nowrap text-fg-muted">{label}</span>
                    <span className="flex min-w-0 items-baseline gap-2 whitespace-nowrap">
                        <b className="text-[19px] leading-tight font-semibold tabular">{value}</b>
                        {hint && <span className="min-w-0 truncate text-hint text-fg-muted">{hint}</span>}
                    </span>
                </span>
            </Tag>
        );
    }
    return (
        <div
            data-slot="stat-tile"
            className={cn(
                'flex flex-col gap-2.5 rounded-md border border-line bg-surface px-4 py-3.5',
                'in-data-[slot=stat-strip]:gap-1 in-data-[slot=stat-strip]:rounded-none in-data-[slot=stat-strip]:border-0 in-data-[slot=stat-strip]:px-3.5 in-data-[slot=stat-strip]:py-3',
                className,
            )}
            {...props}
        >
            <div className="flex items-start justify-between gap-2">
                <span className="text-fg-muted in-data-[slot=stat-strip]:text-caption">{label}</span>
                {icon && (
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-selected text-primary [&_svg]:size-4">
                        {icon}
                    </span>
                )}
            </div>
            <b className="text-display leading-none font-semibold tracking-[-0.02em] tabular in-data-[slot=stat-strip]:text-[22px] in-data-[slot=stat-strip]:leading-[1.3] in-data-[slot=stat-strip]:tracking-[-0.01em]">
                {value}
            </b>
            {(delta || hint) && (
                <span className="flex items-center gap-1.5 text-caption text-fg-muted">
                    {delta && (
                        <Badge
                            size="sm"
                            variant={deltaGood === undefined ? 'neutral' : deltaGood ? 'success' : 'warning'}
                            className="in-data-[slot=stat-strip]:font-semibold"
                        >
                            {delta}
                        </Badge>
                    )}
                    {hint}
                </span>
            )}
        </div>
    );
}

export { StatStrip, StatTile, type StatTileProps };
