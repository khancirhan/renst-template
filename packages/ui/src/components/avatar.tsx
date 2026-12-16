// Structure from shadcn/ui new-york-v4 "avatar" (fetched 2026-11-10); styles from the design system board.
// Board `.av`: initials on neutral grey, 600 weight; sm 24, md 32, lg 40. Groups overlap 8px (6px for sm) with a 2px white ring.
import { Avatar as AvatarPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function Avatar({
    className,
    size = 'md',
    ...props
}: ComponentProps<typeof AvatarPrimitive.Root> & { size?: 'sm' | 'md' | 'lg' }) {
    return (
        <AvatarPrimitive.Root
            data-slot="avatar"
            data-size={size}
            className={cn(
                'group/avatar relative flex shrink-0 overflow-hidden rounded-full select-none',
                'size-8 text-[11.5px] data-[size=lg]:size-10 data-[size=lg]:text-body data-[size=sm]:size-6 data-[size=sm]:text-[10px]',
                className,
            )}
            {...props}
        />
    );
}

function AvatarImage({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Image>) {
    return (
        <AvatarPrimitive.Image
            data-slot="avatar-image"
            className={cn('aspect-square size-full object-cover', className)}
            {...props}
        />
    );
}

function AvatarFallback({ className, ...props }: ComponentProps<typeof AvatarPrimitive.Fallback>) {
    return (
        <AvatarPrimitive.Fallback
            data-slot="avatar-fallback"
            className={cn(
                'flex size-full items-center justify-center rounded-full bg-neutral-bg font-semibold text-neutral-fg',
                className,
            )}
            {...props}
        />
    );
}

function AvatarGroup({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="avatar-group"
            className={cn(
                // 24px (sm) avatars overlap 6px, as on the screen boards, so two-letter initials aren't covered
                'flex -space-x-2 has-[[data-size=sm]]:-space-x-1.5 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-surface',
                className,
            )}
            {...props}
        />
    );
}

/** "+3" at the end of a group: primary tint. */
function AvatarGroupCount({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            data-slot="avatar-group-count"
            className={cn(
                'relative flex size-8 shrink-0 items-center justify-center rounded-full bg-selected text-[11.5px] font-semibold text-fg-selected ring-2 ring-surface',
                className,
            )}
            {...props}
        />
    );
}

export { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage };
