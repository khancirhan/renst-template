// Structure from shadcn/ui new-york-v4 "menubar" (fetched 2026-11-10); styles from the design system board.
import { Check, ChevronRight, Circle } from 'lucide-react';
import { Menubar as MenubarPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';
import { menuContent, menuItem, menuLabel, menuSeparator } from '../lib/overlay';

/** A row of menu triggers; each MenubarMenu opens a board-style menu. Not on the board yet. */
function Menubar({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Root>) {
    return (
        <MenubarPrimitive.Root
            data-slot="menubar"
            className={cn(
                'flex h-control-md w-fit items-center gap-0.5 rounded-sm border border-line bg-surface p-[3px]',
                className,
            )}
            {...props}
        />
    );
}

function MenubarMenu(props: ComponentProps<typeof MenubarPrimitive.Menu>) {
    return <MenubarPrimitive.Menu data-slot="menubar-menu" {...props} />;
}

function MenubarPortal(props: ComponentProps<typeof MenubarPrimitive.Portal>) {
    return <MenubarPrimitive.Portal data-slot="menubar-portal" {...props} />;
}

/** 26px ghost item inside the 34px bar; open is the field-grey of a highlighted menu item. */
function MenubarTrigger({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Trigger>) {
    return (
        <MenubarPrimitive.Trigger
            data-slot="menubar-trigger"
            className={cn(
                'flex h-[26px] items-center rounded-xs px-2 font-medium text-fg-body select-none hover:bg-field data-[state=open]:bg-field data-[state=open]:text-fg',
                className,
            )}
            {...props}
        />
    );
}

function MenubarContent({ className, sideOffset = 4, ...props }: ComponentProps<typeof MenubarPrimitive.Content>) {
    return (
        <MenubarPrimitive.Portal>
            <MenubarPrimitive.Content
                data-slot="menubar-content"
                sideOffset={sideOffset}
                className={cn(
                    menuContent,
                    'max-h-(--radix-menubar-content-available-height) origin-(--radix-menubar-content-transform-origin)',
                    className,
                )}
                {...props}
            />
        </MenubarPrimitive.Portal>
    );
}

function MenubarGroup(props: ComponentProps<typeof MenubarPrimitive.Group>) {
    return <MenubarPrimitive.Group data-slot="menubar-group" {...props} />;
}

function MenubarItem({
    className,
    inset,
    variant = 'default',
    ...props
}: ComponentProps<typeof MenubarPrimitive.Item> & { inset?: boolean; variant?: 'default' | 'destructive' }) {
    return (
        <MenubarPrimitive.Item
            data-slot="menubar-item"
            data-inset={inset || undefined}
            data-variant={variant}
            className={cn(menuItem, className)}
            {...props}
        />
    );
}

function MenubarCheckboxItem({
    className,
    children,
    checked,
    ...props
}: ComponentProps<typeof MenubarPrimitive.CheckboxItem>) {
    return (
        <MenubarPrimitive.CheckboxItem
            data-slot="menubar-checkbox-item"
            data-inset
            className={cn(menuItem, className)}
            checked={checked}
            {...props}
        >
            <span className="pointer-events-none absolute left-2 flex size-[15px] items-center justify-center">
                <MenubarPrimitive.ItemIndicator>
                    <Check className="text-primary!" strokeWidth={2} />
                </MenubarPrimitive.ItemIndicator>
            </span>
            {children}
        </MenubarPrimitive.CheckboxItem>
    );
}

function MenubarRadioGroup(props: ComponentProps<typeof MenubarPrimitive.RadioGroup>) {
    return <MenubarPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />;
}

function MenubarRadioItem({ className, children, ...props }: ComponentProps<typeof MenubarPrimitive.RadioItem>) {
    return (
        <MenubarPrimitive.RadioItem
            data-slot="menubar-radio-item"
            data-inset
            className={cn(menuItem, className)}
            {...props}
        >
            <span className="pointer-events-none absolute left-2 flex size-[15px] items-center justify-center">
                <MenubarPrimitive.ItemIndicator>
                    <Circle className="size-2! fill-primary text-primary!" />
                </MenubarPrimitive.ItemIndicator>
            </span>
            {children}
        </MenubarPrimitive.RadioItem>
    );
}

function MenubarLabel({
    className,
    inset,
    ...props
}: ComponentProps<typeof MenubarPrimitive.Label> & { inset?: boolean }) {
    return (
        <MenubarPrimitive.Label
            data-slot="menubar-label"
            data-inset={inset || undefined}
            className={cn(menuLabel, className)}
            {...props}
        />
    );
}

function MenubarSeparator({ className, ...props }: ComponentProps<typeof MenubarPrimitive.Separator>) {
    return (
        <MenubarPrimitive.Separator data-slot="menubar-separator" className={cn(menuSeparator, className)} {...props} />
    );
}

/** A key hint at the right of an item, in the board's Kbd style. */
function MenubarShortcut({ className, ...props }: ComponentProps<'span'>) {
    return (
        <span
            data-slot="menubar-shortcut"
            className={cn(
                'ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-line-strong bg-surface px-[5px] text-[11px] text-fg-muted',
                className,
            )}
            {...props}
        />
    );
}

function MenubarSub(props: ComponentProps<typeof MenubarPrimitive.Sub>) {
    return <MenubarPrimitive.Sub data-slot="menubar-sub" {...props} />;
}

function MenubarSubTrigger({
    className,
    inset,
    children,
    ...props
}: ComponentProps<typeof MenubarPrimitive.SubTrigger> & { inset?: boolean }) {
    return (
        <MenubarPrimitive.SubTrigger
            data-slot="menubar-sub-trigger"
            data-inset={inset || undefined}
            className={cn(menuItem, 'data-[state=open]:bg-field data-[state=open]:text-fg', className)}
            {...props}
        >
            {children}
            <ChevronRight className="ml-auto" />
        </MenubarPrimitive.SubTrigger>
    );
}

function MenubarSubContent({ className, ...props }: ComponentProps<typeof MenubarPrimitive.SubContent>) {
    return (
        <MenubarPrimitive.SubContent
            data-slot="menubar-sub-content"
            className={cn(menuContent, 'origin-(--radix-menubar-content-transform-origin)', className)}
            {...props}
        />
    );
}

export {
    Menubar,
    MenubarCheckboxItem,
    MenubarContent,
    MenubarGroup,
    MenubarItem,
    MenubarLabel,
    MenubarMenu,
    MenubarPortal,
    MenubarRadioGroup,
    MenubarRadioItem,
    MenubarSeparator,
    MenubarShortcut,
    MenubarSub,
    MenubarSubContent,
    MenubarSubTrigger,
    MenubarTrigger,
};
