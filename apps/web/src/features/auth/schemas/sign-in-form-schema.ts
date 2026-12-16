import { z } from 'zod';

/** The sign-in form. The form's own messages; the wire shape is `loginRequestSchema`. */
export const signInFormSchema = z.object({
    email: z.string().trim().min(3, 'Enter your email.'),
    password: z.string().min(1, 'Enter your password.'),
    keepSignedIn: z.boolean(),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;
