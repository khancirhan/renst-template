// Structure from shadcn/ui new-york-v4 "sonner" (fetched 2026-11-10); styles from the design system board.
// Light only (no next-themes). Board toast: bottom centre, white, 360px, 6s, one action.
import { AlertCircle, Check, Info, TriangleAlert } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

function ToastIcon({ tone, children }: { tone: string; children: ReactNode }) {
    return (
        <span className={`flex size-5 shrink-0 items-center justify-center rounded-full [&_svg]:size-3 ${tone}`}>
            {children}
        </span>
    );
}

const actionClass = {
    desk: 'inline-flex h-control-sm shrink-0 items-center rounded-sm px-2.5 text-[12.5px] font-medium text-primary hover:bg-field',
    // Mobile: the toast action is an app-sm ghost at 600.
    app: 'inline-flex h-control-app-sm shrink-0 items-center rounded-sm px-3 text-[13px] font-semibold text-primary hover:bg-field',
} as const;
const toastClass = {
    desk: 'pointer-events-auto flex w-[360px] items-start gap-2.5 rounded-md border border-line bg-surface px-3.5 py-3 font-sans text-body text-fg shadow-md',
    app: 'pointer-events-auto flex w-full items-center gap-2.5 rounded-md border border-line bg-surface py-3 pr-3 pl-3.5 font-sans text-[13px] text-fg shadow-md',
} as const;

export interface HxToasterProps extends ToasterProps {
    /** `app`: the mobile app's toast, full column width less 12px insets, one at a time. */
    layout?: 'desk' | 'app';
}

/** Mount once (AppProviders). Fire with `toast('Item saved', { description, action: { label: 'Undo', onClick } })`. */
function Toaster({ layout = 'desk', style, mobileOffset, ...props }: HxToasterProps) {
    const app = layout === 'app';
    return (
        <Sonner
            theme="light"
            position="bottom-center"
            duration={6000}
            visibleToasts={app ? 1 : undefined}
            mobileOffset={
                app && (mobileOffset === undefined || typeof mobileOffset === 'object')
                    ? { left: 12, right: 12, ...mobileOffset }
                    : mobileOffset
            }
            style={{
                zIndex: 'var(--ds-z-toast)',
                ...(app && ({ '--width': 'calc(min(100vw, 430px) - 24px)' } as CSSProperties)),
                ...style,
            }}
            icons={{
                success: (
                    <ToastIcon tone="bg-success-bg text-success-dot">
                        <Check strokeWidth={3} />
                    </ToastIcon>
                ),
                error: (
                    <ToastIcon tone="bg-danger-bg text-fg-danger">
                        <AlertCircle strokeWidth={2.5} />
                    </ToastIcon>
                ),
                warning: (
                    <ToastIcon tone="bg-warning-bg text-warning-dot">
                        <TriangleAlert strokeWidth={2.5} />
                    </ToastIcon>
                ),
                info: (
                    <ToastIcon tone="bg-info-bg text-info-fg">
                        <Info strokeWidth={2.5} />
                    </ToastIcon>
                ),
            }}
            toastOptions={{
                unstyled: true,
                classNames: {
                    toast: toastClass[layout],
                    icon: 'm-0 mt-px',
                    content: 'flex flex-1 flex-col gap-0.5',
                    title: 'font-semibold',
                    description: 'text-caption text-fg-muted',
                    actionButton: actionClass[layout],
                    cancelButton:
                        'inline-flex h-control-sm shrink-0 items-center rounded-sm px-2.5 text-[12.5px] font-medium text-fg-body hover:bg-field',
                },
            }}
            {...props}
        />
    );
}

export { toast } from 'sonner';
export { Toaster };
