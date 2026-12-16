// Structure from shadcn/ui new-york-v4 "chart" (fetched 2026-11-10); styles from the design system board.
import { type ComponentProps, createContext, type ReactNode, useContext, useId, useMemo } from 'react';
import type { TooltipValueType } from 'recharts';
import * as RechartsPrimitive from 'recharts';
import { cn } from '../lib/cn';

const INITIAL_DIMENSION = { width: 320, height: 200 } as const;
type TooltipNameType = number | string;

/**
 * Series by data key: label for the legend and tooltip, colour as a token var
 * (`var(--color-chart-seen)`). Each key is exposed to the chart as `var(--color-<key>)`.
 * Board rule: a new series needs a new validated `chart.*` token, never a status colour.
 */
export type ChartConfig = Record<string, { label?: ReactNode; color?: string }>;

const ChartContext = createContext<{ config: ChartConfig } | null>(null);

function useChart() {
    const context = useContext(ChartContext);
    if (!context) throw new Error('useChart must be used within a <ChartContainer />');
    return context;
}

/** Give it a height (`h-[150px]`); axis text 11px muted. */
function ChartContainer({
    id,
    className,
    children,
    config,
    initialDimension = INITIAL_DIMENSION,
    ...props
}: ComponentProps<'div'> & {
    config: ChartConfig;
    children: ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>['children'];
    initialDimension?: { width: number; height: number };
}) {
    const uniqueId = useId();
    const chartId = `chart-${id ?? uniqueId.replace(/:/g, '')}`;

    return (
        <ChartContext.Provider value={{ config }}>
            <div
                data-slot="chart"
                data-chart={chartId}
                className={cn(
                    'flex justify-center text-[11px] [&_.recharts-cartesian-axis-tick_text]:fill-fg-muted [&_.recharts-layer]:outline-hidden [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-subtle [&_.recharts-surface]:outline-hidden',
                    className,
                )}
                {...props}
            >
                <ChartStyle id={chartId} config={config} />
                <RechartsPrimitive.ResponsiveContainer initialDimension={initialDimension}>
                    {children}
                </RechartsPrimitive.ResponsiveContainer>
            </div>
        </ChartContext.Provider>
    );
}

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
    const vars = Object.entries(config)
        .filter(([, item]) => item.color)
        .map(([key, item]) => `  --color-${key}: ${item.color};`);
    if (!vars.length) return null;
    return <style dangerouslySetInnerHTML={{ __html: `[data-chart=${id}] {\n${vars.join('\n')}\n}` }} />;
}

const ChartTooltip = RechartsPrimitive.Tooltip;

/** A floating surface (12px corners, border, shadow.md): the day, then each series with its swatch and figure. */
function ChartTooltipContent({
    active,
    payload,
    className,
    hideLabel = false,
    label,
    labelFormatter,
    formatter,
    nameKey,
    labelKey,
}: ComponentProps<typeof RechartsPrimitive.Tooltip> &
    ComponentProps<'div'> & { hideLabel?: boolean; nameKey?: string; labelKey?: string } & Omit<
        RechartsPrimitive.DefaultTooltipContentProps<TooltipValueType, TooltipNameType>,
        'accessibilityLayer'
    >) {
    const { config } = useChart();

    const tooltipLabel = useMemo(() => {
        if (hideLabel || !payload?.length) return null;
        const [item] = payload;
        const key = `${labelKey ?? item?.dataKey ?? item?.name ?? 'value'}`;
        const itemConfig = getPayloadConfigFromPayload(config, item, key);
        const value = !labelKey && typeof label === 'string' ? (config[label]?.label ?? label) : itemConfig?.label;
        if (labelFormatter) return <div className="font-medium text-fg">{labelFormatter(value, payload)}</div>;
        return value ? <div className="font-medium text-fg">{value}</div> : null;
    }, [label, labelFormatter, payload, hideLabel, config, labelKey]);

    if (!active || !payload?.length) return null;

    return (
        <div
            className={cn(
                'grid min-w-32 items-start gap-1.5 rounded-md border border-line bg-surface px-2.5 py-2 text-caption shadow-md',
                className,
            )}
        >
            {tooltipLabel}
            <div className="grid gap-1.5">
                {payload
                    .filter((item) => item.type !== 'none')
                    .map((item, index) => {
                        const key = `${nameKey ?? item.name ?? item.dataKey ?? 'value'}`;
                        const itemConfig = getPayloadConfigFromPayload(config, item, key);
                        return (
                            <div key={key} className="flex w-full items-center gap-2">
                                {formatter && item?.value !== undefined && item.name ? (
                                    formatter(item.value, item.name, item, index, item.payload)
                                ) : (
                                    <>
                                        <span
                                            className="size-2.5 shrink-0 rounded-[3px]"
                                            style={{ background: item.payload?.fill ?? item.color }}
                                        />
                                        <span className="flex flex-1 items-center justify-between gap-3">
                                            <span className="text-fg-muted">{itemConfig?.label ?? item.name}</span>
                                            {item.value != null && (
                                                <span className="font-semibold text-fg tabular">
                                                    {typeof item.value === 'number'
                                                        ? item.value.toLocaleString('en-IN')
                                                        : String(item.value)}
                                                </span>
                                            )}
                                        </span>
                                    </>
                                )}
                            </div>
                        );
                    })}
            </div>
        </div>
    );
}

const ChartLegend = RechartsPrimitive.Legend;

/** Board: always on, above the bars, left-aligned; 10px swatch with 3px corners, 14px between items. */
function ChartLegendContent({
    className,
    payload,
    nameKey,
}: ComponentProps<'div'> & { nameKey?: string } & RechartsPrimitive.DefaultLegendContentProps) {
    const { config } = useChart();
    if (!payload?.length) return null;
    const order = Object.keys(config);

    return (
        <div className={cn('flex items-center gap-3.5 pb-3 text-caption text-fg', className)}>
            {payload
                .filter((item) => item.type !== 'none')
                // Recharts lists stacked series top-down; the board lists them in config order.
                .sort((a, b) => order.indexOf(`${a.dataKey}`) - order.indexOf(`${b.dataKey}`))
                .map((item) => {
                    const key = `${nameKey ?? item.dataKey ?? 'value'}`;
                    const itemConfig = getPayloadConfigFromPayload(config, item, key);
                    return (
                        <div key={key} className="flex items-center gap-2">
                            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: item.color }} />
                            {itemConfig?.label}
                        </div>
                    );
                })}
        </div>
    );
}

function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
    if (typeof payload !== 'object' || payload === null) return undefined;
    const payloadPayload =
        'payload' in payload && typeof payload.payload === 'object' && payload.payload !== null
            ? payload.payload
            : undefined;

    let configLabelKey: string = key;
    if (key in payload && typeof payload[key as keyof typeof payload] === 'string') {
        configLabelKey = payload[key as keyof typeof payload] as string;
    } else if (
        payloadPayload &&
        key in payloadPayload &&
        typeof payloadPayload[key as keyof typeof payloadPayload] === 'string'
    ) {
        configLabelKey = payloadPayload[key as keyof typeof payloadPayload] as string;
    }
    return configLabelKey in config ? config[configLabelKey] : config[key];
}

export { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent };
