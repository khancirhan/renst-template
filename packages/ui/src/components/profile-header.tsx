import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/**
 * The identity strip a detail screen opens with : a card, 14px 16px,
 * avatar, the name (16px semibold) with its badges, one muted tabular meta line, and `actions` on the right
 * (buttons, or a facts list). Separate meta entries with ProfileHeaderDot.
 */
function ProfileHeader({
    title,
    avatar,
    badges,
    meta,
    note,
    actions,
    className,
}: {
    title: ReactNode;
    /** A 52px Avatar (`className="size-[52px] text-[17px]"`). */
    avatar?: ReactNode;
    badges?: ReactNode;
    meta?: ReactNode;
    note?: ReactNode;
    actions?: ReactNode;
    className?: string;
}) {
    return (
        <section
            data-slot="profile-header"
            className={cn(
                'flex flex-none flex-wrap items-center gap-4 rounded-md border border-line bg-surface px-4 py-3.5',
                className,
            )}
        >
            {avatar}
            <div className="flex min-w-[220px] flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="m-0 text-[16px] font-semibold text-fg">{title}</h2>
                    {badges}
                </div>
                {meta && <div className="flex flex-wrap items-center gap-x-1.5 text-fg-muted tabular">{meta}</div>}
                {note && <div className="text-caption text-fg-muted">{note}</div>}
            </div>
            {actions && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </section>
    );
}

/** The meta line's separator: punctuation, hidden from screen readers. */
function ProfileHeaderDot() {
    return <span aria-hidden="true">·</span>;
}

export { ProfileHeader, ProfileHeaderDot };
