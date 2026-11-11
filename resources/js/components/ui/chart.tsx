import { formatCount } from '@/lib/display-number';
import { cn } from '@/lib/utils';
import type { ComponentProps, ReactNode } from 'react';
import {
    ResponsiveContainer,
    Tooltip,
    type TooltipContentProps,
} from 'recharts';

export function ChartContainer({
    children,
    className,
    ...props
}: ComponentProps<'div'> & {
    children: ComponentProps<typeof ResponsiveContainer>['children'];
}) {
    return (
        <div
            className={cn(
                '[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line]:stroke-border h-64 min-w-0 text-xs',
                className,
            )}
            {...props}
        >
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                {children}
            </ResponsiveContainer>
        </div>
    );
}
export const ChartTooltip = Tooltip;
export function ChartTooltipContent({
    active,
    payload,
    label,
    formatValue = (value) => formatCount(Number(value)),
}: Partial<TooltipContentProps<number | string, string>> & {
    formatValue?: (value: number | string) => ReactNode;
}) {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-card text-card-foreground grid min-w-36 gap-2 rounded-lg border px-3 py-2 text-xs shadow-lg">
            {label != null && <p className="font-medium">{label}</p>}
            {payload.map((item, index) => (
                <div
                    key={`${item.dataKey}-${index}`}
                    className="flex items-center justify-between gap-4"
                >
                    <span className="flex items-center gap-2">
                        <span
                            className="size-2 shrink-0 rounded-sm"
                            style={{
                                backgroundColor:
                                    item.color || item.payload.fill,
                            }}
                        />
                        {item.name}
                    </span>
                    <span className="font-medium tabular-nums">
                        {item.value == null
                            ? 'Sin registrar'
                            : formatValue(String(item.value))}
                    </span>
                </div>
            ))}
        </div>
    );
}
export function ChartLegendContent({
    items,
}: {
    items: { label: string; color: string }[];
}) {
    return (
        <div
            className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs"
            aria-label="Leyenda"
        >
            {items.map((item) => (
                <span key={item.label} className="flex items-center gap-2">
                    <span
                        aria-hidden="true"
                        className="size-2 shrink-0 rounded-sm"
                        style={{ backgroundColor: item.color }}
                    />
                    {item.label}
                </span>
            ))}
        </div>
    );
}
