import { ChevronDown, ListFilter } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { SelectContent, SelectItem } from './select';

/**
 * A table toolbar's filter row (board Table: search, "Status: All", then the page action). One line;
 * it scrolls sideways rather than wrapping so the table below doesn't jump as filters are added.
 */
function FilterBar({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="filter-bar"
            role="toolbar"
            className={cn('flex min-w-0 items-center gap-2 overflow-x-auto', className)}
            {...props}
        />
    );
}

/**
 * A toggle for one slice of a list; selected is the selected tint (board rule "Selected state").
 * `size="sm"` is the in-dialog choice chip: 30px, 12.5px, and the
 * selected chip keeps a primary outline.
 */
function FilterChip({
    className,
    active = false,
    count,
    size = 'md',
    children,
    ...props
}: ComponentProps<'button'> & { active?: boolean; count?: number; size?: 'sm' | 'md' }) {
    return (
        <button
            type="button"
            data-slot="filter-chip"
            data-size={size}
            aria-pressed={active}
            className={cn(
                'inline-flex h-control-md shrink-0 items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-3 font-medium whitespace-nowrap text-fg-body shadow-sm',
                'transition-colors duration-fast hover:bg-subtle disabled:pointer-events-none disabled:opacity-45',
                'aria-pressed:border-transparent aria-pressed:bg-selected aria-pressed:text-fg-selected aria-pressed:shadow-none',
                size === 'sm' && 'h-[30px] px-[11px] text-[12.5px] shadow-none aria-pressed:border-primary',
                className,
            )}
            {...props}
        >
            {children}
            {count !== undefined && <span className="text-fg-muted tabular">{count}</span>}
        </button>
    );
}

interface FilterOption<T extends string> {
    value: T;
    label: ReactNode;
    count?: number;
}

/** A row of FilterChips; exactly one is active. */
function FilterChipGroup<T extends string>({
    options,
    value,
    onValueChange,
    className,
    'aria-label': ariaLabel,
}: {
    options: readonly FilterOption<T>[];
    value: T;
    onValueChange: (value: T) => void;
    className?: string;
    'aria-label'?: string;
}) {
    return (
        <div role="group" aria-label={ariaLabel} data-slot="filter-chip-group" className={cn('flex gap-2', className)}>
            {options.map((o) => (
                <FilterChip
                    key={o.value}
                    active={o.value === value}
                    count={o.count}
                    onClick={() => onValueChange(o.value)}
                >
                    {o.label}
                </FilterChip>
            ))}
        </div>
    );
}

/** A select that reads as the board's "Status: All" outline button: filter icon, muted label, value, chevron. */
function FilterDropdown<T extends string>({
    label,
    options,
    value,
    onValueChange,
    className,
    ...props
}: Omit<ComponentProps<typeof SelectPrimitive.Root>, 'value' | 'onValueChange' | 'children'> & {
    /** Names what is filtered: "Status". */
    label: ReactNode;
    options: readonly { value: T; label: ReactNode }[];
    value: T;
    onValueChange: (value: T) => void;
    className?: string;
}) {
    const selected = options.find((o) => o.value === value);
    return (
        <SelectPrimitive.Root value={value} onValueChange={(v) => onValueChange(v as T)} {...props}>
            <SelectPrimitive.Trigger
                data-slot="filter-dropdown"
                className={cn(
                    'inline-flex h-control-md shrink-0 items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-3 font-medium whitespace-nowrap text-fg-body shadow-sm',
                    'transition-colors duration-fast hover:bg-subtle data-[state=open]:bg-subtle [&_svg]:size-[15px] [&_svg]:shrink-0',
                    className,
                )}
            >
                <ListFilter strokeWidth={1.8} aria-hidden="true" />
                <span>
                    {label}: {selected?.label}
                </span>
                <ChevronDown className="text-fg-muted" strokeWidth={2} aria-hidden="true" />
            </SelectPrimitive.Trigger>
            <SelectContent>
                {options.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                        {o.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </SelectPrimitive.Root>
    );
}

export { FilterBar, FilterChip, FilterChipGroup, FilterDropdown };
