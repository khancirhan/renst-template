// Structure from shadcn/ui new-york-v4 "select" (fetched 2026-11-10); styles from the design system board.
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';

function Select(props: ComponentProps<typeof SelectPrimitive.Root>) {
    return <SelectPrimitive.Root data-slot="select" {...props} />;
}

function SelectGroup(props: ComponentProps<typeof SelectPrimitive.Group>) {
    return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

function SelectValue(props: ComponentProps<typeof SelectPrimitive.Value>) {
    return <SelectPrimitive.Value data-slot="select-value" {...props} />;
}

/**
 * Board "Select": the filled field box with a 15px chevron. `prefix` is a filter's
 * role filter: a muted label ("Role") before a medium-weight value.
 */
function SelectTrigger({
    className,
    children,
    prefix,
    ...props
}: Omit<ComponentProps<typeof SelectPrimitive.Trigger>, 'prefix'> & { prefix?: ReactNode }) {
    return (
        <SelectPrimitive.Trigger
            data-slot="select-trigger"
            className={cn(
                'flex h-control-md w-full min-w-0 items-center justify-between gap-2 rounded-sm border border-transparent bg-field px-3 text-left text-body text-fg outline-none',
                'transition-[background-color,border-color,box-shadow] duration-base',
                // hover grey only at rest: focused, open and invalid stay white
                'hover:not-focus-visible:not-data-[state=open]:not-aria-invalid:bg-field-hover',
                'focus-visible:border-focus focus-visible:bg-surface focus-visible:shadow-focus',
                'data-[state=open]:border-focus data-[state=open]:bg-surface data-[state=open]:shadow-focus',
                'aria-invalid:border-invalid aria-invalid:bg-surface aria-invalid:focus-visible:shadow-focus-invalid',
                'data-[placeholder]:text-fg-hint disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-field',
                '[&>span]:truncate',
                className,
            )}
            {...props}
        >
            {prefix ? (
                <span className="flex min-w-0 items-center gap-1.5">
                    <span className="shrink-0 text-fg-muted">{prefix}</span>
                    <span className="truncate font-medium">{children}</span>
                </span>
            ) : (
                children
            )}
            <SelectPrimitive.Icon asChild>
                <ChevronDown className="size-[15px] shrink-0 text-fg-muted" strokeWidth={2} />
            </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
    );
}

/** Board `.pop .menu`: white, 1px border, 12px corners, shadow.md, 5px padding. */
function SelectContent({
    className,
    children,
    position = 'popper',
    align = 'start',
    ...props
}: ComponentProps<typeof SelectPrimitive.Content>) {
    return (
        <SelectPrimitive.Portal>
            <SelectPrimitive.Content
                data-slot="select-content"
                className={cn(
                    'relative z-(--ds-z-menu) max-h-(--radix-select-content-available-height) min-w-[200px] origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto',
                    'rounded-md border border-line bg-surface text-body text-fg-body shadow-md duration-base',
                    'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
                    'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
                    position === 'popper' && 'data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1',
                    className,
                )}
                position={position}
                align={align}
                {...props}
            >
                <SelectScrollUpButton />
                <SelectPrimitive.Viewport
                    className={cn(
                        'p-1.25',
                        position === 'popper' &&
                            'h-(--radix-select-trigger-height) w-full min-w-(--radix-select-trigger-width) scroll-my-1.25',
                    )}
                >
                    {children}
                </SelectPrimitive.Viewport>
                <SelectScrollDownButton />
            </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
    );
}

function SelectLabel({ className, ...props }: ComponentProps<typeof SelectPrimitive.Label>) {
    return (
        <SelectPrimitive.Label
            data-slot="select-label"
            className={cn('px-2 py-1.5 text-caption text-fg-muted', className)}
            {...props}
        />
    );
}

/** Board `.mi`: 32px, 6px corners; highlighted row is field-grey with primary text. */
function SelectItem({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Item>) {
    return (
        <SelectPrimitive.Item
            data-slot="select-item"
            className={cn(
                'relative flex h-8 w-full cursor-default items-center gap-2 rounded-xs pr-8 pl-2 outline-none select-none',
                'focus:bg-field focus:text-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                '[&_svg]:size-[15px] [&_svg]:shrink-0 [&_svg]:text-fg-muted',
                className,
            )}
            {...props}
        >
            <span className="absolute right-2 flex size-[15px] items-center justify-center">
                <SelectPrimitive.ItemIndicator>
                    <Check className="text-primary!" strokeWidth={2} />
                </SelectPrimitive.ItemIndicator>
            </span>
            <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
        </SelectPrimitive.Item>
    );
}

function SelectSeparator({ className, ...props }: ComponentProps<typeof SelectPrimitive.Separator>) {
    return (
        <SelectPrimitive.Separator
            data-slot="select-separator"
            className={cn('pointer-events-none -mx-1.25 my-1 h-px bg-line-subtle', className)}
            {...props}
        />
    );
}

function SelectScrollUpButton({ className, ...props }: ComponentProps<typeof SelectPrimitive.ScrollUpButton>) {
    return (
        <SelectPrimitive.ScrollUpButton
            data-slot="select-scroll-up-button"
            className={cn('flex cursor-default items-center justify-center py-1 text-fg-muted', className)}
            {...props}
        >
            <ChevronUp className="size-[15px]" />
        </SelectPrimitive.ScrollUpButton>
    );
}

function SelectScrollDownButton({ className, ...props }: ComponentProps<typeof SelectPrimitive.ScrollDownButton>) {
    return (
        <SelectPrimitive.ScrollDownButton
            data-slot="select-scroll-down-button"
            className={cn('flex cursor-default items-center justify-center py-1 text-fg-muted', className)}
            {...props}
        >
            <ChevronDown className="size-[15px]" />
        </SelectPrimitive.ScrollDownButton>
    );
}

export {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectScrollDownButton,
    SelectScrollUpButton,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
};
