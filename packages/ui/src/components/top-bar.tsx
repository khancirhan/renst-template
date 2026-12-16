import { Bell, ChevronDown, Search } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Avatar, AvatarFallback } from './avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from './dropdown-menu';
import { IconButton } from './icon-button';
import { Input, type InputProps } from './input';
import { Kbd } from './kbd';

/**
 * 52px, white, 1px bottom rule, 0 16px, 12px gaps. Identical on every
 * screen: TopBarSearch on the left, a flexible gap, TopBarNotifications and TopBarProfile on the right.
 * No page title, breadcrumb or page actions (those live in the PageHeader).
 */
function TopBar({ className, children, ...props }: ComponentProps<'header'>) {
    return (
        <header
            data-slot="top-bar"
            className={cn(
                'flex h-topbar flex-none items-center gap-3 border-b border-line-subtle bg-surface px-4',
                className,
            )}
            {...props}
        >
            {children}
        </header>
    );
}

/** Board: a 260px search field with the ⌘K hint. Global search. */
function TopBarSearch({ boxClassName, ...props }: InputProps) {
    return (
        <Input
            type="search"
            aria-label="Search"
            placeholder="Search"
            leftIcon={<Search strokeWidth={1.7} />}
            rightSlot={<Kbd>⌘K</Kbd>}
            boxClassName={cn('w-[260px] flex-none', boxClassName)}
            {...props}
        />
    );
}

/** Outline bell; an 8px primary dot when `unread` > 0, and the count in its accessible name. */
function TopBarNotifications({
    unread = 0,
    className,
    ...props
}: Omit<ComponentProps<'button'>, 'children'> & { unread?: number }) {
    return (
        <span className={cn('relative flex-none', className)}>
            <IconButton
                variant="outline"
                label={unread ? `Notifications, ${unread} new` : 'Notifications'}
                icon={<Bell strokeWidth={1.7} />}
                {...props}
            />
            {unread > 0 && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1.5 right-[7px] size-2 rounded-full border-[1.5px] border-surface bg-primary"
                />
            )}
        </span>
    );
}

/**
 * The profile button (32px avatar, name over role, chevron) and its menu: name and email on top, then
 * `children` (My profile, Help & support, a separator, Sign out as a `destructive` item).
 */
function TopBarProfile({
    name,
    roleLabel,
    email,
    initials,
    children,
}: {
    name: string;
    /** The staff role under the name ("Admin"). */
    roleLabel: ReactNode;
    email: ReactNode;
    initials: string;
    children: ReactNode;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    data-slot="top-bar-profile"
                    className="flex h-control-lg flex-none items-center gap-2 rounded-sm pr-1.5 pl-1 text-left text-fg transition-colors duration-fast hover:bg-field data-[state=open]:bg-field"
                >
                    <Avatar size="md">
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <span className="flex flex-col leading-tight">
                        <b className="text-[12.5px] font-semibold">{name}</b>
                        <span className="text-[11px] text-fg-muted">{roleLabel}</span>
                    </span>
                    <ChevronDown aria-hidden="true" className="size-[13px] text-fg-muted" strokeWidth={1.7} />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[210px]">
                <DropdownMenuLabel className="mb-1 flex flex-col border-b border-line px-2 pt-1.5 pb-2 text-body text-fg">
                    <b className="font-semibold">{name}</b>
                    <span className="text-caption font-normal text-fg-muted">{email}</span>
                </DropdownMenuLabel>
                {children}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export { TopBar, TopBarNotifications, TopBarProfile, TopBarSearch };
