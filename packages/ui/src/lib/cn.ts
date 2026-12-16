import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// the own size names, so `cn('h-control-md', 'h-7')` keeps only `h-7` like a built-in scale would.
const sizes = [
    'control-sm',
    'control-md',
    'control-lg',
    'control-xl',
    'topbar',
    'page-header',
    'table-header',
    'table-row',
    'badge',
    'sidebar-collapsed',
    'sidebar-expanded',
    'detail-panel',
    'search',
    // Modal's `size` sets one; a `className` width (`w-modal-compare`) must replace it, not race it in the CSS.
    'modal-confirm',
    'modal-form',
    'modal-wide',
    'modal-wizard',
    'modal-compare',
    'modal-wizard-height',
];

// Teach tailwind-merge the design-system scales. Text sizes matter most: `text-body` (size) and `text-fg-muted`
// (colour) are different groups and mustn't cancel each other out.
const twMerge = extendTailwindMerge({
    extend: {
        classGroups: {
            'font-size': [{ text: ['display', 'title', 'heading', 'body', 'caption', 'hint'] }],
            h: [{ h: sizes }],
            w: [{ w: sizes }],
            size: [{ size: sizes }],
            'min-h': [{ 'min-h': sizes }],
            'max-h': [{ 'max-h': sizes }],
            rounded: [{ rounded: ['xs', 'sm', 'md', 'lg', 'full'] }],
            shadow: [{ shadow: ['sm', 'md', 'lg', 'focus', 'focus-invalid'] }],
        },
    },
});

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}
