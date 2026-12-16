// Structure from shadcn/ui new-york-v4 "slider" (fetched 2026-11-10); styles from the design system board.
import { Slider as SliderPrimitive } from 'radix-ui';
import { type ComponentProps, useMemo } from 'react';
import { cn } from '../lib/cn';

/** Board "Slider · stepper": 6px field-grey track, primary range, 16px white thumb with a 2px primary ring. */
function Slider({
    className,
    defaultValue,
    value,
    min = 0,
    max = 100,
    ...props
}: ComponentProps<typeof SliderPrimitive.Root>) {
    const values = useMemo(
        () => (Array.isArray(value) ? value : Array.isArray(defaultValue) ? defaultValue : [min]),
        [value, defaultValue, min],
    );
    return (
        <SliderPrimitive.Root
            data-slot="slider"
            defaultValue={defaultValue}
            value={value}
            min={min}
            max={max}
            className={cn(
                'relative flex h-4 w-full touch-none items-center select-none data-[disabled]:opacity-50',
                className,
            )}
            {...props}
        >
            <SliderPrimitive.Track
                data-slot="slider-track"
                className="relative h-1.5 grow overflow-hidden rounded-full bg-field"
            >
                <SliderPrimitive.Range data-slot="slider-range" className="absolute h-full rounded-full bg-primary" />
            </SliderPrimitive.Track>
            {values.map((_, i) => (
                <SliderPrimitive.Thumb
                    data-slot="slider-thumb"
                    key={i}
                    className="block size-4 shrink-0 rounded-full border-2 border-primary bg-surface shadow-sm disabled:pointer-events-none"
                />
            ))}
        </SliderPrimitive.Root>
    );
}

export { Slider };
