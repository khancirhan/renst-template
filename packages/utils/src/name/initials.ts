/** First letter of the first and last words: `Jane van Doe` → `JD`, `Jane` → `J`. */
export function initials(name: string): string {
    const words = name.trim().split(/\s+/);
    const first = words[0]?.charAt(0) ?? '';
    const last = words.length > 1 ? (words.at(-1)?.charAt(0) ?? '') : '';
    return `${first}${last}`.toUpperCase();
}
