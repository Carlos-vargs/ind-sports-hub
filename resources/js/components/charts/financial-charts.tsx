import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatDate } from '@/lib/display-date';
import { formatAmount, formatCount } from '@/lib/display-number';
import { useId, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from 'recharts';

type FinancialSet = {
    monthly: ({ month: string } & Record<string, string>)[];
    states: { status: string; count: number; amount: string }[];
    federations: {
        id: number | string;
        name: string;
        label: string;
        amount: string;
    }[];
};
export type FinancialAnalytics = {
    from: string;
    to: string;
    statuses: string[];
    sets: Record<'real' | 'simulated', Record<'NIO' | 'USD', FinancialSet>>;
};
const labels: Record<string, string> = {
    pending: 'Pendientes',
    accepted: 'Aceptadas',
    cancelled: 'Canceladas',
    approved: 'Aprobadas',
    rejected: 'Rechazadas',
};
const colors = ['var(--chart-3)', 'var(--chart-5)', 'var(--chart-4)'];
const compact = (value: number) =>
    new Intl.NumberFormat('es-NI', {
        notation: 'compact',
        maximumFractionDigits: 1,
    }).format(value);
function Empty() {
    return (
        <p className="text-muted-foreground flex h-64 items-center justify-center text-center text-sm">
            Sin registros para esta selección.
        </p>
    );
}
export default function FinancialCharts({
    analytics,
    title = 'Análisis presupuestario',
    filtered = false,
    dateLabel = 'emisión',
}: {
    analytics: FinancialAnalytics;
    title?: string;
    filtered?: boolean;
    dateLabel?: 'emisión' | 'solicitud';
}) {
    const [currency, setCurrency] = useState<'NIO' | 'USD'>('NIO');
    const [mode, setMode] = useState<'real' | 'simulated'>('real');
    const id = useId();
    const data = analytics.sets[mode][currency];
    const money = (value: number | string) =>
        `${currency === 'NIO' ? 'C$' : 'US$'} ${formatAmount(value)}`;
    const total = data.states.reduce((sum, item) => sum + item.count, 0);
    const monthly = data.monthly.map((row) => ({
        month: row.month,
        ...Object.fromEntries(
            analytics.statuses.map((key) => [key, Number(row[key])]),
        ),
    }));
    const legend = analytics.statuses.map((key, index) => ({
        label: labels[key],
        color: colors[index],
    }));
    return (
        <section className="min-w-0 space-y-4" aria-label={title}>
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="text-muted-foreground text-sm">
                        {formatDate(analytics.from)} –{' '}
                        {formatDate(analytics.to)} ·{' '}
                        {mode === 'real' ? 'Datos reales' : 'Datos simulados'} ·{' '}
                        {currency}
                    </p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <div className="space-y-1">
                        <Label htmlFor={`${id}-currency`}>
                            Moneda del gráfico
                        </Label>
                        <Select
                            value={currency}
                            onValueChange={(value) =>
                                setCurrency(value as 'NIO' | 'USD')
                            }
                        >
                            <SelectTrigger
                                id={`${id}-currency`}
                                className="w-32"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="NIO">NIO · C$</SelectItem>
                                <SelectItem value="USD">USD · US$</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1">
                        <Label htmlFor={`${id}-mode`}>Datos del gráfico</Label>
                        <Select
                            value={mode}
                            onValueChange={(value) =>
                                setMode(value as 'real' | 'simulated')
                            }
                        >
                            <SelectTrigger id={`${id}-mode`} className="w-36">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="real">Reales</SelectItem>
                                <SelectItem value="simulated">
                                    Simuladas
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>
            <p className="text-muted-foreground text-xs">
                Estos selectores afectan únicamente los gráficos. Estados
                actuales, no historial de transiciones.{' '}
                {filtered &&
                    'Se aplican búsqueda, federación y fechas; el estado filtra solo el listado. Las tarjetas y el listado conservan ambos tipos de datos.'}
            </p>
            <div className="grid min-w-0 gap-4 xl:grid-cols-2">
                <Card className="min-w-0 xl:col-span-2">
                    <CardHeader>
                        <CardTitle>Montos por mes y estado</CardTitle>
                        <CardDescription>
                            Según fecha de {dateLabel}; incluye todos los
                            estados, sin convertir monedas.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {total ? (
                            <ChartContainer>
                                <AreaChart
                                    data={monthly}
                                    aria-label={`Montos mensuales en ${currency}`}
                                    accessibilityLayer
                                    margin={{ left: 0, right: 12, top: 8 }}
                                >
                                    <CartesianGrid vertical={false} />
                                    <XAxis
                                        dataKey="month"
                                        tickLine={false}
                                        axisLine={false}
                                        minTickGap={24}
                                    />
                                    <YAxis
                                        tickFormatter={compact}
                                        width={52}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <ChartTooltip
                                        content={
                                            <ChartTooltipContent
                                                formatValue={money}
                                            />
                                        }
                                    />
                                    {analytics.statuses.map((key, index) => (
                                        <Area
                                            key={key}
                                            type="linear"
                                            dataKey={key}
                                            name={labels[key]}
                                            stackId="amount"
                                            stroke={
                                                Number(
                                                    data.states[index].amount,
                                                ) === 0
                                                    ? 'transparent'
                                                    : colors[index]
                                            }
                                            fill={colors[index]}
                                            fillOpacity={0.18}
                                            isAnimationActive={false}
                                        />
                                    ))}
                                </AreaChart>
                            </ChartContainer>
                        ) : (
                            <Empty />
                        )}
                        <ChartLegendContent items={legend} />
                        <details>
                            <summary className="cursor-pointer text-sm">
                                Consultar montos mensuales
                            </summary>
                            <div className="overflow-x-auto">
                                <table className="w-full text-right text-sm">
                                    <caption className="sr-only">
                                        Montos mensuales en {currency}
                                    </caption>
                                    <thead>
                                        <tr>
                                            <th
                                                scope="col"
                                                className="p-2 text-left"
                                            >
                                                Mes
                                            </th>
                                            {analytics.statuses.map((key) => (
                                                <th
                                                    scope="col"
                                                    className="p-2"
                                                    key={key}
                                                >
                                                    {labels[key]}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.monthly.map((row) => (
                                            <tr
                                                className="border-t"
                                                key={row.month}
                                            >
                                                <th
                                                    scope="row"
                                                    className="p-2 text-left font-normal"
                                                >
                                                    {row.month}
                                                </th>
                                                {analytics.statuses.map(
                                                    (key) => (
                                                        <td
                                                            className="p-2 tabular-nums"
                                                            key={key}
                                                        >
                                                            {money(row[key])}
                                                        </td>
                                                    ),
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </details>
                    </CardContent>
                </Card>
                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle>Registros por estado</CardTitle>
                        <CardDescription>
                            {formatCount(total)} registros en {currency}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {total ? (
                            <ChartContainer>
                                <PieChart
                                    accessibilityLayer
                                    aria-label={`Registros por estado en ${currency}`}
                                >
                                    <Pie
                                        data={data.states
                                            .filter((row) => row.count > 0)
                                            .map((row) => ({
                                                ...row,
                                                name: labels[row.status],
                                                fill: colors[
                                                    analytics.statuses.indexOf(
                                                        row.status,
                                                    )
                                                ],
                                            }))}
                                        dataKey="count"
                                        nameKey="name"
                                        innerRadius="60%"
                                        outerRadius="85%"
                                        stroke="var(--card)"
                                        strokeWidth={3}
                                        isAnimationActive={false}
                                    />
                                    <ChartTooltip
                                        content={<ChartTooltipContent />}
                                    />
                                </PieChart>
                            </ChartContainer>
                        ) : (
                            <Empty />
                        )}
                        <dl className="space-y-2">
                            {data.states.map((row, index) => (
                                <div
                                    className="flex flex-wrap justify-between gap-2 text-sm"
                                    key={row.status}
                                >
                                    <dt className="flex items-center gap-2">
                                        <span
                                            aria-hidden="true"
                                            className="size-2 rounded-sm"
                                            style={{
                                                backgroundColor: colors[index],
                                            }}
                                        />
                                        {labels[row.status]}
                                    </dt>
                                    <dd className="tabular-nums">
                                        {formatCount(row.count)} ·{' '}
                                        {money(row.amount)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                </Card>
                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle>Montos por federación</CardTitle>
                        <CardDescription>
                            Seis principales y otras · todos los estados
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {total ? (
                            <ChartContainer>
                                <BarChart
                                    data={data.federations.map((row) => ({
                                        ...row,
                                        amount: Number(row.amount),
                                    }))}
                                    layout="vertical"
                                    aria-label={`Montos por federación en ${currency}`}
                                    accessibilityLayer
                                    margin={{ right: 12 }}
                                >
                                    <CartesianGrid horizontal={false} />
                                    <XAxis
                                        type="number"
                                        tickFormatter={compact}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="label"
                                        width={76}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(value: string) =>
                                            value.length > 10
                                                ? `${value.slice(0, 9)}…`
                                                : value
                                        }
                                    />
                                    <ChartTooltip
                                        content={
                                            <ChartTooltipContent
                                                formatValue={money}
                                            />
                                        }
                                    />
                                    <Bar
                                        dataKey="amount"
                                        name="Monto"
                                        fill="var(--chart-1)"
                                        radius={[0, 4, 4, 0]}
                                        maxBarSize={28}
                                        isAnimationActive={false}
                                    />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <Empty />
                        )}
                        <dl className="space-y-2">
                            {data.federations.map((row) => (
                                <div
                                    className="flex flex-wrap justify-between gap-2 text-sm"
                                    key={row.id}
                                >
                                    <dt className="min-w-0 break-words">
                                        {row.name}
                                    </dt>
                                    <dd className="tabular-nums">
                                        {money(row.amount)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                </Card>
            </div>
        </section>
    );
}
