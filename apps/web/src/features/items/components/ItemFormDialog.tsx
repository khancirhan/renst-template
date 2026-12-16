import { zodResolver } from '@hookform/resolvers/zod';
import { isValidationError, toApiError } from '@repo/api-client';
import { FieldBlock, FormDialog, Input, SwitchRow, toast } from '@repo/ui';
import { Controller, useForm } from 'react-hook-form';
import { useCreateItemMutation } from '../hooks/useCreateItemMutation';
import { useUpdateItemMutation } from '../hooks/useUpdateItemMutation';
import { type ItemFormValues, itemFormSchema } from '../schemas/item-form-schema';
import type { Item } from '../types/item-types';
import { toFormErrors, toFormValues, toWritePayload } from '../utils/item-form';

const NAME_ID = 'item-name';

/** Add (item = null) or Edit. Mounted only while open, keyed by item, so each opening starts fresh. */
export function ItemFormDialog({ item, onOpenChange }: { item: Item | null; onOpenChange: (open: boolean) => void }) {
    const isEdit = item !== null;
    const { register, control, formState, setError, handleSubmit } = useForm<ItemFormValues>({
        resolver: zodResolver(itemFormSchema),
        defaultValues: toFormValues(item),
        mode: 'onTouched', // errors after leaving a field (or on submit), never while typing it the first time
    });
    const create = useCreateItemMutation();
    const update = useUpdateItemMutation();
    const nameError = formState.errors.name?.message;

    const save = handleSubmit(async (values) => {
        const body = toWritePayload(values);
        try {
            if (item) await update.mutateAsync({ id: item.id, body });
            else await create.mutateAsync(body);
            toast(isEdit ? 'Item saved' : 'Item added', { description: body.name });
            onOpenChange(false);
        } catch (error) {
            const apiError = toApiError(error);
            if (!isValidationError(apiError)) {
                toast(apiError.message);
                return;
            }
            // Field errors go under their input; anything the form has no input for becomes a toast.
            const { fields, unmapped } = toFormErrors(apiError.fieldErrors);
            for (const [field, message] of fields) setError(field, { message });
            if (unmapped) toast(apiError.message);
        }
    });

    return (
        <FormDialog
            open
            onOpenChange={onOpenChange}
            title={isEdit ? 'Edit item' : 'Add item'}
            onSubmit={save}
            submitLabel={isEdit ? 'Save changes' : 'Add item'}
            loading={formState.isSubmitting}
        >
            <FieldBlock label="Name" htmlFor={NAME_ID} required error={nameError}>
                <Input
                    id={NAME_ID}
                    autoFocus
                    autoComplete="off"
                    aria-invalid={nameError ? true : undefined}
                    aria-describedby={nameError ? `${NAME_ID}-error` : undefined}
                    {...register('name')}
                />
            </FieldBlock>
            <Controller
                control={control}
                name="active"
                render={({ field }) => (
                    <SwitchRow
                        variant="boxed"
                        label="Active"
                        hint={
                            field.value ? 'In use. Turn it off before deleting it.' : 'Not in use. It can be deleted.'
                        }
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        onBlur={field.onBlur}
                    />
                )}
            />
        </FormDialog>
    );
}
