import { Check, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../lib/cn';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

export interface ComboboxOption {
    value: string;
    label: string;
}

export interface ComboboxProps {
    options: ComboboxOption[];
    value: string | undefined;
    onValueChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    id?: string;
    disabled?: boolean;
    'aria-invalid'?: boolean;
    'aria-describedby'?: string;
    className?: string;
}

/**
 * A Select with search, built the way shadcn documents it (Popover + Command).
 * The trigger is the Select trigger; the list is a menu.
 */
export function Combobox({
    options,
    value,
    onValueChange,
    placeholder = 'Select…',
    searchPlaceholder = 'Search…',
    emptyText = 'No matches.',
    className,
    ...trigger
}: ComboboxProps) {
    const [open, setOpen] = useState(false);
    const selected = options.find((o) => o.value === value);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                role="combobox"
                aria-expanded={open}
                data-slot="combobox-trigger"
                className={cn(
                    'flex h-control-md w-full min-w-0 items-center justify-between gap-2 rounded-sm border border-transparent bg-field px-3 text-left text-body text-fg outline-none',
                    'transition-[background-color,border-color,box-shadow] duration-base',
                    // hover grey only at rest: focused, open and invalid stay white
                    'hover:not-focus-visible:not-data-[state=open]:not-aria-invalid:bg-field-hover',
                    'focus-visible:border-focus focus-visible:bg-surface focus-visible:shadow-focus',
                    'data-[state=open]:border-focus data-[state=open]:bg-surface data-[state=open]:shadow-focus',
                    'aria-invalid:border-invalid aria-invalid:bg-surface disabled:cursor-not-allowed disabled:opacity-50',
                    className,
                )}
                {...trigger}
            >
                <span className={cn('truncate', !selected && 'text-fg-hint')}>{selected?.label ?? placeholder}</span>
                <ChevronDown className="size-[15px] shrink-0 text-fg-muted" strokeWidth={2} aria-hidden="true" />
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-(--radix-popover-trigger-width) min-w-[200px] gap-0 overflow-hidden p-0"
            >
                <Command>
                    <CommandInput placeholder={searchPlaceholder} />
                    <CommandList>
                        <CommandEmpty>{emptyText}</CommandEmpty>
                        <CommandGroup>
                            {options.map((o) => (
                                <CommandItem
                                    key={o.value}
                                    value={o.label}
                                    onSelect={() => {
                                        onValueChange(o.value);
                                        setOpen(false);
                                    }}
                                    className="pr-8"
                                >
                                    <span className="min-w-0 truncate" title={o.label}>
                                        {o.label}
                                    </span>
                                    {o.value === value && (
                                        <Check className="absolute right-2 text-primary!" strokeWidth={2} />
                                    )}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
