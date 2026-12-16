import type { ItemWriteDto } from '@repo/web-schemas';
import type { ItemFormValues } from '../schemas/item-form-schema';
import type { Item } from '../types/item-types';

export function toFormValues(item: Item | null): ItemFormValues {
    return item ? { name: item.name, active: item.status === 'active' } : { name: '', active: true };
}

/** Never send `getValues()` as-is: the wire shape is the contract's. */
export function toWritePayload(values: ItemFormValues): ItemWriteDto {
    return { name: values.name.trim(), status: values.active ? 'active' : 'inactive' };
}

/** Wire field → form field, only for inputs that show an error. `status` has none, so its 422 is toasted. */
const FORM_FIELD_BY_WIRE_FIELD: Record<string, keyof ItemFormValues> = { name: 'name' };

/**
 * Splits a 422's `fieldErrors` into those the form can show under an input and whether any were left over.
 * Leftovers (or an empty object) must surface as a toast, or Save would fail silently.
 */
export function toFormErrors(fieldErrors: Record<string, string> = {}): {
    fields: [keyof ItemFormValues, string][];
    unmapped: boolean;
} {
    const fields: [keyof ItemFormValues, string][] = [];
    let unmapped = false;
    for (const [wireField, message] of Object.entries(fieldErrors)) {
        const formField = FORM_FIELD_BY_WIRE_FIELD[wireField];
        if (formField) fields.push([formField, message]);
        else unmapped = true;
    }
    return { fields, unmapped: unmapped || fields.length === 0 };
}
