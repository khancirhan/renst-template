// the wizard step bar (Main's booking dialog, board `steps`): one bar per step, `01 Title`, and a caption.
import { cn } from '../lib/cn';

export interface StepBarStep {
    key: string;
    title: string;
    /** Shown under a done step: what was picked there. */
    caption?: string;
    /** Can be clicked to go back (or forward to a step already reached). */
    enabled: boolean;
}

/** For a Modal's `band`. Done and current steps fill their bar; the current one says `In progress`. */
function StepBar({
    steps,
    current,
    onSelect,
}: {
    steps: StepBarStep[];
    /** Index of the step in progress. */
    current: number;
    onSelect: (key: string) => void;
}) {
    return (
        <div data-slot="step-bar" className="flex gap-3.5">
            {steps.map((s, i) => {
                const now = i === current;
                const done = i < current;
                return (
                    <button
                        key={s.key}
                        type="button"
                        disabled={!s.enabled}
                        aria-current={now ? 'step' : undefined}
                        onClick={() => onSelect(s.key)}
                        className={cn(
                            'flex min-w-0 flex-1 flex-col gap-[7px] text-left',
                            s.enabled ? 'cursor-pointer' : 'cursor-default',
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className={cn('block h-1 rounded-xs', now || done ? 'bg-primary' : 'bg-line')}
                        />
                        <span className="flex items-baseline gap-[7px]">
                            <span
                                className={cn('text-[11.5px] tabular-nums', now ? 'text-fg-selected' : 'text-fg-muted')}
                            >
                                {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className={cn('font-semibold', now || done ? 'text-fg' : 'text-fg-muted')}>
                                {s.title}
                            </span>
                        </span>
                        <span className="min-h-4 truncate text-caption text-fg-muted">
                            {now ? 'In progress' : done ? (s.caption ?? '') : ''}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

export { StepBar };
