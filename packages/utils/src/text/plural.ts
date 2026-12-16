/** `plural(1, 'item', 'items')` → `1 item`; `plural(3, 'item', 'items')` → `3 items`. */
export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
