// Structure from shadcn/ui new-york-v4 "navigation-menu" (fetched 2026-11-10); styles from the design system board.
import { ChevronDown } from 'lucide-react';
import { NavigationMenu as NavigationMenuPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { floating } from '../lib/overlay';

/**
 * Links with drop-down panels. Not on the board yet. Built without shadcn's shared viewport: each panel
 * floats under its own trigger like a popover (white, border, 12px corners, shadow.md).
 */
function NavigationMenu({ className, children, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Root>) {
    return (
        <NavigationMenuPrimitive.Root
            data-slot="navigation-menu"
            className={cn('relative flex max-w-max flex-1 items-center', className)}
            {...props}
        >
            {children}
        </NavigationMenuPrimitive.Root>
    );
}

function NavigationMenuList({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.List>) {
    return (
        <NavigationMenuPrimitive.List
            data-slot="navigation-menu-list"
            className={cn('m-0 flex list-none items-center gap-1 p-0', className)}
            {...props}
        />
    );
}

function NavigationMenuItem({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Item>) {
    return (
        <NavigationMenuPrimitive.Item
            data-slot="navigation-menu-item"
            className={cn('relative', className)}
            {...props}
        />
    );
}

/** 34px ghost control, `radius.sm`; open and hover are field-grey. */
const navigationMenuTriggerStyle =
    'inline-flex h-control-md w-max items-center justify-center gap-1 rounded-sm px-3 font-medium text-fg-body no-underline transition-colors duration-fast hover:bg-field data-[active]:text-fg-selected data-[state=open]:bg-field disabled:pointer-events-none disabled:opacity-50';

function NavigationMenuTrigger({
    className,
    children,
    ...props
}: ComponentProps<typeof NavigationMenuPrimitive.Trigger>) {
    return (
        <NavigationMenuPrimitive.Trigger
            data-slot="navigation-menu-trigger"
            className={cn(navigationMenuTriggerStyle, 'group', className)}
            {...props}
        >
            {children}
            <ChevronDown
                aria-hidden="true"
                className="size-3.5 text-fg-muted transition-transform duration-fast group-data-[state=open]:rotate-180"
            />
        </NavigationMenuPrimitive.Trigger>
    );
}

function NavigationMenuContent({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Content>) {
    return (
        <NavigationMenuPrimitive.Content
            data-slot="navigation-menu-content"
            className={cn(floating, 'absolute top-full left-0 mt-1 min-w-[220px] p-1', className)}
            {...props}
        />
    );
}

/** A menu-row link: 6px corners, 15px muted icon, highlighted field-grey; `active` is the selected tint. */
function NavigationMenuLink({ className, ...props }: ComponentProps<typeof NavigationMenuPrimitive.Link>) {
    return (
        <NavigationMenuPrimitive.Link
            data-slot="navigation-menu-link"
            className={cn(
                'flex flex-col gap-0.5 rounded-xs px-2 py-1.5 text-fg-body no-underline hover:bg-field focus:bg-field data-[active]:bg-selected data-[active]:text-fg-selected [&_svg]:size-[15px] [&_svg]:text-fg-muted',
                className,
            )}
            {...props}
        />
    );
}

export {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
};
