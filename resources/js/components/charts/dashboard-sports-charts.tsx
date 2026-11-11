import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { formatCount } from '@/lib/display-number';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
} from 'recharts';
export function RegistrationsChart({
    data,
}: {
    data: { label: string; value: number }[];
}) {
    return (
        <>
            <ChartContainer>
                <AreaChart
                    data={data}
                    accessibilityLayer
                    margin={{ right: 12, top: 8 }}
                >
                    <CartesianGrid vertical={false} />
                    <XAxis
                        dataKey="label"
                        minTickGap={28}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        allowDecimals={false}
                        width={40}
                        tickLine={false}
                        axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                        type="linear"
                        dataKey="value"
                        name="Altas"
                        stroke="var(--chart-1)"
                        fill="var(--chart-1)"
                        fillOpacity={0.16}
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ChartContainer>
            <details className="mt-4 text-sm">
                <summary className="cursor-pointer">
                    Consultar altas mensuales
                </summary>
                <dl className="mt-3 grid grid-cols-2 gap-2">
                    {data.map((row) => (
                        <div
                            key={row.label}
                            className="flex justify-between gap-2"
                        >
                            <dt>{row.label}</dt>
                            <dd>{formatCount(row.value)}</dd>
                        </div>
                    ))}
                </dl>
            </details>
        </>
    );
}
export function DisciplinesChart({
    data,
}: {
    data: { name: string; value: number }[];
}) {
    return data.length ? (
        <ChartContainer>
            <BarChart
                data={data}
                layout="vertical"
                accessibilityLayer
                margin={{ right: 12 }}
            >
                <CartesianGrid horizontal={false} />
                <XAxis
                    type="number"
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                />
                <YAxis
                    dataKey="name"
                    type="category"
                    width={100}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value: string) =>
                        value.length > 13 ? `${value.slice(0, 12)}…` : value
                    }
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                    dataKey="value"
                    name="Atletas"
                    fill="var(--chart-1)"
                    radius={[0, 4, 4, 0]}
                    maxBarSize={24}
                    isAnimationActive={false}
                />
            </BarChart>
        </ChartContainer>
    ) : null;
}
