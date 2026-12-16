import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

export interface PageHeaderProps extends Omit<ComponentProps<'header'>, 'title'> {
    title: ReactNode;
    /** Left of the title block, vertically centred: the back IconButton on a detail page. */
    leading?: ReactNode;
    /** A Breadcrumb, on nested pages only (it would repeat the title on top-level screens). */
    breadcrumb?: ReactNode;
    /** 12px muted line under the title. */
    subtitle?: ReactNode;
    /** Right-aligned; page-wide create actions live here. */
    actions?: ReactNode;
    /** A section TabsList, drawn on the bottom edge. */
    tabs?: ReactNode;
}

/**
 * Board: white, 12px 16px, breadcrumb over a 19px semibold title,
 * actions right, section tabs on its bottom rule.
 */
export function PageHeader({
    title,
    leading,
    breadcrumb,
    subtitle,
    actions,
    tabs,
    className,
    ...props
}: PageHeaderProps) {
    return (
        <header
            data-slot="page-header"
            className={cn(
                'flex min-h-page-header flex-col justify-center border-b border-line bg-surface px-4 pt-3',
                !tabs && 'pb-3',
                className,
            )}
            {...props}
        >
            <div className="flex flex-wrap items-start gap-3">
                {leading && <div className="flex shrink-0 self-center">{leading}</div>}
                <div className="flex min-w-0 flex-1 flex-col gap-px my-auto">
                    {breadcrumb}
                    <h1 className="m-0 text-[19px] leading-tight font-semibold tracking-[-0.01em] text-fg">{title}</h1>
                    {subtitle && <span className="text-caption text-fg-muted">{subtitle}</span>}
                </div>
                {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
            </div>
            {tabs && <div className="mt-1">{tabs}</div>}
        </header>
    );
}
