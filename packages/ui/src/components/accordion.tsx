// Structure from shadcn/ui new-york-v4 "accordion" (fetched 2026-11-10); styles from the design system board.
// Board `.acc`: one bordered 12px box, items split by 1px rules, 12px 14px rows, muted body.
import { ChevronDown } from 'lucide-react';
import { Accordion as AccordionPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '../lib/cn';

function Accordion({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Root>) {
    return (
        <AccordionPrimitive.Root
            data-slot="accordion"
            className={cn('overflow-hidden rounded-md border border-line', className)}
            {...props}
        />
    );
}

function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
    return (
        <AccordionPrimitive.Item
            data-slot="accordion-item"
            className={cn('border-b border-line last:border-b-0', className)}
            {...props}
        />
    );
}

function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
    return (
        <AccordionPrimitive.Header className="m-0 flex">
            <AccordionPrimitive.Trigger
                data-slot="accordion-trigger"
                className={cn(
                    'flex flex-1 items-center justify-between gap-4 bg-transparent px-3.5 py-3 text-left font-medium text-fg',
                    'transition-colors duration-fast hover:bg-row-hover disabled:pointer-events-none disabled:opacity-50',
                    'data-[state=open]:border-b data-[state=open]:border-line [&[data-state=open]>svg]:rotate-180',
                    className,
                )}
                {...props}
            >
                {children}
                <ChevronDown
                    className="pointer-events-none size-[15px] shrink-0 text-fg-muted transition-transform duration-base"
                    strokeWidth={2}
                />
            </AccordionPrimitive.Trigger>
        </AccordionPrimitive.Header>
    );
}

function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
    return (
        <AccordionPrimitive.Content
            data-slot="accordion-content"
            className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
            {...props}
        >
            <div className={cn('px-3.5 pb-3 leading-normal text-fg-muted', className)}>{children}</div>
        </AccordionPrimitive.Content>
    );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
