// Structure from shadcn/ui new-york-v4 "aspect-ratio" (fetched 2026-11-10).
import { AspectRatio as AspectRatioPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

/** Keeps a box at `ratio` (16 / 9…) as its width changes. Not on the board yet; no styles of its own. */
function AspectRatio(props: ComponentProps<typeof AspectRatioPrimitive.Root>) {
    return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}

export { AspectRatio };
