import { Badge, DataTable, type DataTableColumn, IconButton } from '@repo/ui';
import { formatDateTime } from '@repo/utils';
import { Pencil, Trash2 } from 'lucide-react';
import { type ReactNode, useMemo } from 'react';
import type { Item } from '../types/item-types';

/** Presentational: write controls come in as `canEdit` / `canDelete`, decided once by the page. */
export function ItemsTable({
    rows,
    count,
    page,
    limit,
    timezone,
    isLoading,
    isPlaceholderData,
    canEdit,
    canDelete,
    onPageChange,
    onEdit,
    onDelete,
    empty,
    toolbar,
}: {
    rows: Item[];
    count: number;
    page: number;
    limit: number;
    timezone: string;
    isLoading: boolean;
    isPlaceholderData: boolean;
    canEdit: boolean;
    canDelete: boolean;
    onPageChange: (page: number) => void;
    onEdit: (item: Item) => void;
    onDelete: (item: Item) => void;
    empty: ReactNode;
    toolbar?: ReactNode;
}) {
    const columns = useMemo<DataTableColumn<Item>[]>(
        () => [
            {
                id: 'name',
                header: 'Name',
                cell: ({ row }) => <span className="font-semibold text-fg">{row.original.name}</span>,
            },
            {
                id: 'status',
                header: 'Status',
                cell: ({ row }) =>
                    row.original.status === 'active' ? (
                        <Badge variant="success" dot>
                            Active
                        </Badge>
                    ) : (
                        <Badge variant="neutral" dot>
                            Inactive
                        </Badge>
                    ),
            },
            {
                id: 'updated',
                header: 'Updated',
                cell: ({ row }) => (
                    <span className="tabular text-fg-muted">{formatDateTime(row.original.updatedAt, timezone)}</span>
                ),
            },
            {
                id: 'actions',
                header: () => <span className="sr-only">Actions</span>,
                cell: ({ row }) => (
                    <span className="flex items-center justify-end gap-0.5">
                        {canEdit && (
                            <IconButton
                                size="sm"
                                label={`Edit ${row.original.name}`}
                                icon={<Pencil strokeWidth={1.8} />}
                                onClick={() => onEdit(row.original)}
                            />
                        )}
                        {canDelete && (
                            <IconButton
                                size="sm"
                                label={`Delete ${row.original.name}`}
                                icon={<Trash2 strokeWidth={1.8} />}
                                onClick={() => onDelete(row.original)}
                            />
                        )}
                    </span>
                ),
            },
        ],
        [canEdit, canDelete, onEdit, onDelete, timezone],
    );

    return (
        <DataTable
            columns={columns}
            data={rows}
            isLoading={isLoading}
            isPlaceholderData={isPlaceholderData}
            page={page}
            count={count}
            limit={limit}
            onPageChange={onPageChange}
            empty={empty}
            toolbar={toolbar}
        />
    );
}
