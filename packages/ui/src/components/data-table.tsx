import { type CellContext, type ColumnDef, type RowData, tableFeatures, useTable } from '@tanstack/react-table';
import { type ReactNode, useRef } from 'react';
import { cn } from '../lib/cn';
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from './pagination';
import { Skeleton } from './skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './table';

// Core features only: sorting, filtering and paging are server concerns. Built once, as TanStack requires.
const features = tableFeatures({});

const INTERACTIVE = 'a, button, input, select, textarea, label, [role=checkbox], [role=button], [role=menuitem]';

export type DataTableFeatures = typeof features;
/** Column defs for a DataTable, so features need no direct @tanstack/react-table dependency. */
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;
export type DataTableCell<TData extends RowData> = CellContext<DataTableFeatures, TData>;

export type DataTableProps<TData extends RowData> = {
    columns: DataTableColumn<TData>[];
    data: TData[];
    isLoading?: boolean;
    /** A previous page is still showing while the next loads (`keepPreviousData`): dims the rows. */
    isPlaceholderData?: boolean;
    /** One muted line, centred ("No items match these filters."). */
    empty?: ReactNode;
    /** 1-based. */
    page?: number;
    /** Total matching rows (server count), not this page's length. */
    count?: number;
    limit?: number;
    onPageChange?: (page: number) => void;
    onRowClick?: (row: TData) => void;
    /** Pick and go on (a picker dialog's list). */
    onRowDoubleClick?: (row: TData) => void;
    /** Rows drawn selected (bg.selected): checked rows, or the one a side panel shows. */
    isRowActive?: (row: TData) => boolean;
    /** Rows drawn muted (65% opacity): an inactive record that still lists. */
    isRowMuted?: (row: TData) => boolean;
    /** A row that is a group heading or a rule, not a record: what this returns fills the whole row (one cell across every column, no hover, not clickable). `undefined` = a normal row (Sessions: a class heading over its bookings). */
    fullRow?: (row: TData) => ReactNode | undefined;
    /** Extra classes for a row: a token background that marks one (`bg-highlight` on the current record). */
    rowClassName?: (row: TData) => string | undefined;
    /** Prefixes the footer caption with "N selected ·". */
    selectedCount?: number;
    /** Inside the card, above the header row: a title, a count, search and filters. */
    toolbar?: ReactNode;
    /** Filter tabs (`TabsList variant="filter"`) on their own row under the toolbar, drawing the rule. */
    tabs?: ReactNode;
    /** A muted line in the footer, after the pager caption and a `·` when both are set ("Each workspace keeps its own list."). */
    note?: ReactNode;
    className?: string;
};

/** Page numbers around the current one; `null` is an elided gap. */
function pageWindow(page: number, pageCount: number): (number | null)[] {
    if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
    const sorted = [...new Set([1, pageCount, page, page - 1, page + 1])]
        .filter((value) => value >= 1 && value <= pageCount)
        .sort((a, b) => a - b);
    return sorted.flatMap((value, index) => {
        const previous = sorted[index - 1];
        return previous !== undefined && value - previous > 1 ? [null, value] : [value];
    });
}

/**
 * Board "Table": bordered 12px card, 34px header, 44px rows,
 * footer with "Showing 1–4 of 28" and the pager. Pagination is manual: the server slices and returns `count`.
 */
export function DataTable<TData extends RowData>({
    columns,
    data,
    isLoading = false,
    isPlaceholderData = false,
    empty,
    page = 1,
    count,
    limit = 25,
    onPageChange,
    onRowClick,
    onRowDoubleClick,
    isRowActive,
    isRowMuted,
    fullRow,
    rowClassName,
    selectedCount,
    toolbar,
    tabs,
    note,
    className,
}: DataTableProps<TData>) {
    const pageCount = count !== undefined ? Math.max(1, Math.ceil(count / limit)) : 1;
    const table = useTable({ features, columns, data });
    const scrollRef = useRef<HTMLDivElement>(null);

    const changePage = (next: number) => {
        onPageChange?.(next);
        scrollRef.current?.scrollTo({ top: 0 });
    };

    // A page past the end (stale ?page=) keeps the pager so there is a way back.
    const showPager = onPageChange !== undefined && (pageCount > 1 || page > pageCount);
    const rangeFrom = (page - 1) * limit + 1;
    const range =
        count === undefined
            ? null
            : rangeFrom > count
              ? `${count} total`
              : `Showing ${rangeFrom}–${Math.min(rangeFrom + limit - 1, count)} of ${count}`;
    const caption = [selectedCount ? `${selectedCount} selected` : null, range].filter(Boolean).join(' · ');

    return (
        <div
            data-slot="data-table"
            className={cn('flex min-h-0 flex-col overflow-hidden rounded-md border border-line bg-surface', className)}
        >
            {toolbar && (
                <div
                    className={cn(
                        'flex flex-none flex-wrap items-center gap-2 px-3.5 py-2.5',
                        !tabs && 'border-b border-line',
                    )}
                >
                    {toolbar}
                </div>
            )}
            {tabs && <div className="flex-none px-3.5">{tabs}</div>}
            <div
                ref={scrollRef}
                className={cn(
                    'min-h-0 flex-1 overflow-auto transition-opacity duration-base',
                    isPlaceholderData && 'pointer-events-none opacity-60',
                )}
            >
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 5 }, (_, rowIndex) => (
                                <TableRow key={rowIndex}>
                                    {columns.map((_column, cellIndex) => (
                                        <TableCell key={cellIndex}>
                                            <Skeleton className="h-3 w-full" />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : table.getRowModel().rows.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="py-6 text-center text-fg-muted">
                                    {empty}
                                </TableCell>
                            </TableRow>
                        ) : (
                            table.getRowModel().rows.map((row) => {
                                const full = fullRow?.(row.original);
                                if (full !== undefined) {
                                    return (
                                        <TableRow key={row.id} className="[tbody>&]:hover:bg-transparent">
                                            <TableCell colSpan={columns.length} className="p-0 whitespace-normal">
                                                {full}
                                            </TableCell>
                                        </TableRow>
                                    );
                                }
                                return (
                                    <TableRow
                                        key={row.id}
                                        data-state={isRowActive?.(row.original) ? 'selected' : undefined}
                                        className={cn(
                                            onRowClick && 'cursor-pointer',
                                            isRowMuted?.(row.original) && 'opacity-65',
                                            rowClassName?.(row.original),
                                        )}
                                        tabIndex={onRowClick ? 0 : undefined}
                                        onClick={
                                            onRowClick
                                                ? (event) => {
                                                      // A checkbox or button in the row does its own job, not "open".
                                                      if ((event.target as Element).closest(INTERACTIVE)) return;
                                                      onRowClick(row.original);
                                                  }
                                                : undefined
                                        }
                                        onDoubleClick={
                                            onRowDoubleClick
                                                ? (event) => {
                                                      if ((event.target as Element).closest(INTERACTIVE)) return;
                                                      onRowDoubleClick(row.original);
                                                  }
                                                : undefined
                                        }
                                        onKeyDown={
                                            onRowClick
                                                ? (event) => {
                                                      if (event.key === 'Enter' && event.target === event.currentTarget)
                                                          onRowClick(row.original);
                                                  }
                                                : undefined
                                        }
                                    >
                                        {row.getAllCells().map((cell) => (
                                            <TableCell key={cell.id}>
                                                <table.FlexRender cell={cell} />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {(showPager || caption || note) && (
                // Outside the scroll region so sideways scrolling never carries the pager off the card.
                <div className="flex flex-none items-center justify-between gap-3 border-t border-line px-3 py-2">
                    <span className="text-caption text-fg-muted tabular">
                        {caption}
                        {caption && note && ' · '}
                        {note}
                    </span>
                    {showPager && (
                        <Pagination className="mx-0 w-auto">
                            <PaginationContent>
                                <PaginationItem>
                                    <PaginationPrevious
                                        disabled={page <= 1}
                                        onClick={() => changePage(Math.min(page - 1, pageCount))}
                                    />
                                </PaginationItem>
                                {pageWindow(page, pageCount).map((value, index) =>
                                    value === null ? (
                                        <PaginationItem key={`gap-${index}`}>
                                            <PaginationEllipsis />
                                        </PaginationItem>
                                    ) : (
                                        <PaginationItem key={value}>
                                            <PaginationLink isActive={value === page} onClick={() => changePage(value)}>
                                                {value}
                                            </PaginationLink>
                                        </PaginationItem>
                                    ),
                                )}
                                <PaginationItem>
                                    <PaginationNext disabled={page >= pageCount} onClick={() => changePage(page + 1)} />
                                </PaginationItem>
                            </PaginationContent>
                        </Pagination>
                    )}
                </div>
            )}
        </div>
    );
}
