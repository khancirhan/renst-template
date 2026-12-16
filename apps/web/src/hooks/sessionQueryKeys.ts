export const sessionQueryKeys = {
    all: ['session'] as const,
    detail: () => [...sessionQueryKeys.all, 'detail'] as const,
};
