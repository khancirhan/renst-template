// Classes shared by everything that floats (board: "white surface, a 1px border and a shadow").
// Kept in one place so dropdown, context menu, select, popover and command can't drift apart.

/** Board `.pop`: white, 1px border, 12px corners, shadow.md, above modals (z.menu). */
export const floating =
    'z-(--ds-z-menu) rounded-md border border-line bg-surface text-body text-fg-body shadow-md outline-none duration-base data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1';

/** Board `.menu`: 5px padding (1px border + 5px = 6px, so 12px corners nest 6px items), at least 200px. */
export const menuContent = `${floating} min-w-[200px] overflow-x-hidden overflow-y-auto p-1.25`;

/** Board `.mi`: 32px row, 6px corners, 15px muted icon; highlighted is field-grey; destructive is danger text. */
// Radix marks disabled items by the attribute's presence; cmdk always sets data-disabled="true"|"false",
// so the disabled rule lives in menuItem (Radix) and Command adds its own `=true` form on menuItemBase.
export const menuItemBase =
    'relative flex h-8 cursor-default items-center gap-2 rounded-xs px-2 outline-none select-none data-[highlighted]:bg-field data-[highlighted]:text-fg data-[inset]:pl-8 data-[variant=destructive]:text-fg-danger [&_svg]:size-[15px] [&_svg]:shrink-0 [&_svg]:text-fg-muted data-[variant=destructive]:[&_svg]:text-fg-danger';

export const menuItem = `${menuItemBase} data-[disabled]:pointer-events-none data-[disabled]:opacity-50`;

/** Board `.msep`: 1px border.default, flush to the menu edge. */
export const menuSeparator = '-mx-1.25 my-1 h-px bg-line';

export const menuLabel = 'px-2 py-1.5 text-caption font-medium text-fg-muted data-[inset]:pl-8';
