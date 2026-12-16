import { type UseMutationOptions, type UseMutationResult, useMutation } from '@tanstack/react-query';

/**
 * Thin passthrough over `useMutation`, kept as its own hook so every write goes
 * through one place if a cross-cutting concern ever lands here.
 *
 * Call sites use `mutateAsync` inside try/catch, never `mutate` —
 * `mutate` swallows the rejection into mutation state, so nothing can be
 * sequenced after it: no closing a dialog, no resetting a form, no navigating.
 */
export function useDataMutation<TData, TVariables, TContext = unknown>(
    options: UseMutationOptions<TData, Error, TVariables, TContext>,
): UseMutationResult<TData, Error, TVariables, TContext> {
    return useMutation(options);
}
