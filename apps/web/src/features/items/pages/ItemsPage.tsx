import { Button, ErrorState, Input, PageContainer, PageHeader, useDebouncedValue } from '@repo/ui';
import { plural } from '@repo/utils';
import { useNavigate } from '@tanstack/react-router';
import { Plus, Search } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useAccess, useSession } from '@/session';
import { DeleteItemDialog } from '../components/DeleteItemDialog';
import { ItemFormDialog } from '../components/ItemFormDialog';
import { ItemsTable } from '../components/ItemsTable';
import { ITEMS_PER_PAGE } from '../constants/item-list';
import { useItemsQuery } from '../hooks/useItemsQuery';
import { itemsRoute } from '../routes';
import type { Item } from '../types/item-types';

/** The worked example: a server-paged list with search in the URL, Add / Edit / Delete gated per permission. */
export function ItemsPage() {
    const { tenant } = useSession();
    const { can } = useAccess();
    // Decided once here and passed down, so no child invents its own rule.
    const canAdd = can('items.add');
    const canEdit = can('items.edit');
    const canDelete = can('items.delete');

    const { q, page = 1 } = itemsRoute.useSearch();
    const navigate = useNavigate({ from: itemsRoute.fullPath });
    // The box shows every keystroke; the URL (and the request) follows 300ms after typing stops.
    const [query, setQuery] = useState(q ?? '');
    const debounced = useDebouncedValue(query.trim(), 300);
    useEffect(() => {
        if ((debounced || undefined) !== q) void navigate({ search: { q: debounced || undefined }, replace: true });
    }, [debounced, q, navigate]);

    const { data, isPending, isPlaceholderData, error, refetch } = useItemsQuery({ page, limit: ITEMS_PER_PAGE, q });
    // `undefined` = closed, `null` = adding, an item = editing it.
    const [editing, setEditing] = useState<Item | null | undefined>(undefined);
    const [deleting, setDeleting] = useState<Item | null>(null);
    const openDelete = useCallback((item: Item) => setDeleting(item), []);
    const goToPage = (next: number) => void navigate({ search: (s) => ({ ...s, page: next > 1 ? next : undefined }) });
    // A page past the end (its last row deleted, an old link): move to the last page that has rows.
    useEffect(() => {
        if (!data || isPlaceholderData || data.items.length > 0 || page === 1) return;
        const last = Math.ceil(data.count / ITEMS_PER_PAGE);
        void navigate({ search: (s) => ({ ...s, page: last > 1 ? last : undefined }), replace: true });
    }, [data, isPlaceholderData, page, navigate]);

    return (
        <>
            <PageHeader
                title="Items"
                actions={
                    canAdd && (
                        <Button variant="primary" icon={<Plus strokeWidth={2} />} onClick={() => setEditing(null)}>
                            Add item
                        </Button>
                    )
                }
            />
            <PageContainer>
                {error ? (
                    <ErrorState
                        title="Couldn’t load items"
                        description={error.message}
                        onRetry={() => void refetch()}
                    />
                ) : (
                    <ItemsTable
                        rows={data?.items ?? []}
                        count={data?.count ?? 0}
                        page={page}
                        limit={ITEMS_PER_PAGE}
                        timezone={tenant.timezone}
                        isLoading={isPending}
                        isPlaceholderData={isPlaceholderData}
                        canEdit={canEdit}
                        canDelete={canDelete}
                        onPageChange={goToPage}
                        onEdit={setEditing}
                        onDelete={openDelete}
                        empty={q ? 'No items match.' : 'No items yet.'}
                        toolbar={
                            <>
                                <Input
                                    aria-label="Search items"
                                    placeholder="Search items"
                                    leftIcon={<Search strokeWidth={1.8} />}
                                    boxClassName="w-search max-w-full"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                />
                                {data && (
                                    <span className="text-caption text-fg-muted">
                                        {plural(data.count, 'item', 'items')}
                                    </span>
                                )}
                            </>
                        }
                    />
                )}
            </PageContainer>

            {editing !== undefined && (
                <ItemFormDialog
                    key={editing?.id ?? 'new'}
                    item={editing}
                    onOpenChange={(open) => !open && setEditing(undefined)}
                />
            )}
            <DeleteItemDialog item={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
        </>
    );
}
