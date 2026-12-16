import { z } from 'zod';

/** The Add / Edit item form: the form's shape and copy, not the wire's (`itemWriteSchema`). */
export const itemFormSchema = z.object({
    name: z.string().trim().min(2, 'Enter at least 2 letters.').max(60, 'Keep it to 60 letters or fewer.'),
    active: z.boolean(),
});

export type ItemFormValues = z.infer<typeof itemFormSchema>;
