// Structure from shadcn/ui new-york-v4 "input-otp" (fetched 2026-11-10); styles from the design system board.
// Not on the board: each slot is a 34px filled field box; the active one takes the field focus look.
import { OTPInput, OTPInputContext } from 'input-otp';
import { Minus } from 'lucide-react';
import { type ComponentProps, useContext } from 'react';
import { cn } from '../lib/cn';

function InputOTP({
    className,
    containerClassName,
    ...props
}: ComponentProps<typeof OTPInput> & { containerClassName?: string }) {
    return (
        <OTPInput
            data-slot="input-otp"
            containerClassName={cn('flex items-center gap-2 has-disabled:opacity-50', containerClassName)}
            className={cn('disabled:cursor-not-allowed', className)}
            {...props}
        />
    );
}

function InputOTPGroup({ className, ...props }: ComponentProps<'div'>) {
    return <div data-slot="input-otp-group" className={cn('flex items-center gap-1.5', className)} {...props} />;
}

/** `masked` shows a dot for each typed digit (a PIN). */
function InputOTPSlot({
    index,
    masked = false,
    className,
    ...props
}: ComponentProps<'div'> & { index: number; masked?: boolean }) {
    const { char, hasFakeCaret, isActive } = useContext(OTPInputContext)?.slots[index] ?? {};
    return (
        <div
            data-slot="input-otp-slot"
            data-active={isActive}
            className={cn(
                'relative flex size-control-md items-center justify-center rounded-sm border border-transparent bg-field text-heading font-semibold text-fg tabular',
                'transition-[background-color,border-color,box-shadow] duration-base',
                'data-[active=true]:border-focus data-[active=true]:bg-surface data-[active=true]:shadow-focus',
                'aria-invalid:border-invalid aria-invalid:bg-surface',
                className,
            )}
            {...props}
        >
            {masked && char ? '•' : char}
            {hasFakeCaret && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-4 w-px animate-caret-blink bg-fg" />
                </div>
            )}
        </div>
    );
}

function InputOTPSeparator(props: ComponentProps<'div'>) {
    return (
        <div data-slot="input-otp-separator" role="separator" className="text-fg-hint [&_svg]:size-[15px]" {...props}>
            <Minus />
        </div>
    );
}

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot };
