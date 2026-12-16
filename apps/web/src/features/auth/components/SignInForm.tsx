import { zodResolver } from '@hookform/resolvers/zod';
import { toApiError } from '@repo/api-client';
import { Alert, AlertDescription, Button, Checkbox, FieldBlock, Input, Label } from '@repo/ui';
import { CircleAlert, Info } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLoginMutation } from '../hooks/useLoginMutation';
import { type SignInFormValues, signInFormSchema } from '../schemas/sign-in-form-schema';

const EMAIL_ID = 'sign-in-email';
const PASSWORD_ID = 'sign-in-password';
const KEEP_ID = 'sign-in-keep';

/** The server's 401 message (wrong password with the tries left, locked) shows as-is above the fields. */
export function SignInForm({ signedOut, onSignedIn }: { signedOut: boolean; onSignedIn: () => Promise<void> }) {
    const [serverError, setServerError] = useState<string | null>(null);
    const login = useLoginMutation();
    const { register, control, formState, handleSubmit, resetField } = useForm<SignInFormValues>({
        resolver: zodResolver(signInFormSchema),
        defaultValues: { email: '', password: '', keepSignedIn: false },
    });
    const emailError = formState.errors.email?.message;
    const passwordError = formState.errors.password?.message;

    const submit = handleSubmit(async (values) => {
        setServerError(null);
        try {
            await login.mutateAsync(values);
            await onSignedIn();
        } catch (error) {
            setServerError(toApiError(error).message);
            resetField('password');
        }
    });

    return (
        <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
            {signedOut && !serverError && !formState.isSubmitted && (
                <Alert variant="info">
                    <Info />
                    <AlertDescription>You’ve signed out.</AlertDescription>
                </Alert>
            )}
            {serverError && (
                <Alert variant="danger">
                    <CircleAlert />
                    <AlertDescription>{serverError}</AlertDescription>
                </Alert>
            )}

            <FieldBlock label="Email" htmlFor={EMAIL_ID} error={emailError}>
                <Input
                    id={EMAIL_ID}
                    size="lg"
                    type="email"
                    autoFocus
                    autoComplete="username"
                    placeholder="name@example.com"
                    aria-invalid={emailError ? true : undefined}
                    aria-describedby={emailError ? `${EMAIL_ID}-error` : undefined}
                    {...register('email')}
                />
            </FieldBlock>

            <FieldBlock label="Password" htmlFor={PASSWORD_ID} error={passwordError}>
                <Input
                    id={PASSWORD_ID}
                    size="lg"
                    type="password"
                    autoComplete="current-password"
                    placeholder="Your password"
                    aria-invalid={passwordError || serverError ? true : undefined}
                    aria-describedby={passwordError ? `${PASSWORD_ID}-error` : undefined}
                    {...register('password')}
                />
            </FieldBlock>

            <div className="flex items-center gap-2.5">
                <Controller
                    control={control}
                    name="keepSignedIn"
                    render={({ field }) => (
                        <Checkbox
                            id={KEEP_ID}
                            checked={field.value}
                            onCheckedChange={(checked) => field.onChange(checked === true)}
                        />
                    )}
                />
                <Label htmlFor={KEEP_ID} className="font-normal text-fg-body">
                    Keep me signed in on this computer
                </Label>
            </div>

            <Button type="submit" variant="primary" size="xl" fullWidth loading={formState.isSubmitting}>
                {formState.isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
        </form>
    );
}
