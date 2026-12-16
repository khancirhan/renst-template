import { toApiError } from '@repo/api-client';
import { ConfirmDialog, toast } from '@repo/ui';
import { useRef } from 'react';
import { useDeleteItemMutation } from '../hooks/useDeleteItemMutation';
import type { Item } from '../types/item-types';

/** Confirms a delete. The server refuses an active item (409); its message is shown as-is. */
export function DeleteItemDialog({ item, onOpenChange }: { item: Item | null; onOpenChange: (open: boolean) => void }) {
    const remove = useDeleteItemMutation();
    // Keeps the last item while the dialog closes, so the exit animation has content to show.
    const shown = useRef<Item | null>(null);
    if (item) shown.current = item;
    const current = shown.current;
    if (!current) return null;

    const confirm = async () => {
        try {
            await remove.mutateAsync(current.id);
            toast('Item deleted', { description: current.name });
        } catch (error) {
            toast(toApiError(error).message);
        }
        onOpenChange(false);
    };

    return (
        <ConfirmDialog
            open={item !== null}
            onOpenChange={onOpenChange}
            tone="danger"
            title={`Delete ${current.name}?`}
            body="It disappears from the list. This can’t be undone here."
            confirmLabel="Delete item"
            onConfirm={() => void confirm()}
            loading={remove.isPending}
        />
    );
}
