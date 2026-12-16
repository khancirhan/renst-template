import { forwardRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Button, type ButtonProps } from './button';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'iconRight' | 'fullWidth'> {
    icon: ReactNode;
    /** Required: read out by screen readers and shown as the tooltip. */
    label: string;
    /** Shorter tooltip text when `label` carries context for screen readers ("Edit Report Q3" → "Edit"). */
    tooltip?: string;
}

const square = {
    sm: 'w-control-sm px-0',
    md: 'w-control-md px-0',
    lg: 'w-control-lg px-0',
    xl: 'w-control-xl px-0',
    'app-sm': 'w-control-app-sm px-0',
    'app-md': 'w-control-app-md px-0',
    'app-lg': 'w-control-app-lg px-0',
} as const;

/** Square, icon only. With `asChild`, pass the link as the child. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
    { icon, label, tooltip, size = 'md', variant = 'ghost', className, ...rest },
    ref,
) {
    return (
        <Tooltip>
            {/* Keyboard focus shows the tip; a dialog autofocusing its Close button doesn't. */}
            <TooltipTrigger asChild onFocus={(e) => !e.currentTarget.matches(':focus-visible') && e.preventDefault()}>
                <Button
                    ref={ref}
                    variant={variant}
                    size={size}
                    aria-label={label}
                    className={cn(square[size ?? 'md'], className)}
                    icon={icon}
                    {...rest}
                />
            </TooltipTrigger>
            <TooltipContent>{tooltip ?? label}</TooltipContent>
        </Tooltip>
    );
});
