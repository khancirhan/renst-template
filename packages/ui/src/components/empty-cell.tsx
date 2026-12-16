/** A table cell with no value: an em dash in text.hint, read out as "None". A blank cell reads as a bug. */
function EmptyCell() {
    return (
        <span data-slot="empty-cell" className="text-fg-hint">
            <span aria-hidden="true">—</span>
            <span className="sr-only">None</span>
        </span>
    );
}

export { EmptyCell };
