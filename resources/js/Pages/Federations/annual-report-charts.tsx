import { RecordSection } from '@/components/sports/record-fields';
import { formatCount } from '@/lib/display-number';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    LabelList,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const percent = new Intl.NumberFormat('es-NI', {
    style: 'percent',
    maximumFractionDigits: 1,
});
const tooltipStyle = {
    backgroundColor: 'var(--card)',
    borderColor: 'var(--border)',
    color: 'var(--card-foreground)',
    borderRadius: 8,
};

export default function AnnualReportCharts({
    totalAthletes,
    activeAthletes,
    inactiveAthletes,
    unknownStatus,
    medals,
}: {
    totalAthletes: number;
    activeAthletes: number;
    inactiveAthletes: number;
    unknownStatus: number;
    medals: {
        gold_medals: number;
        silver_medals: number;
        bronze_medals: number;
        total: number;
        records_with_unknown_medals: number;
    };
}) {
    const athletes = [
        { name: 'Activos', value: activeAthletes, fill: 'var(--chart-1)' },
        { name: 'Inactivos', value: inactiveAthletes, fill: 'var(--chart-2)' },
        {
            name: 'Sin estado registrado',
            value: unknownStatus,
            fill: 'var(--chart-4)',
        },
    ];
    const visibleAthletes = athletes.filter(({ value }) => value > 0);
    const medalCounts = [
        { name: 'Oro', value: medals.gold_medals },
        { name: 'Plata', value: medals.silver_medals },
        { name: 'Bronce', value: medals.bronze_medals },
    ];

    return (
        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
            <RecordSection
                title="Estado de los atletas"
                description="Distribución de los expedientes registrados en el período, según su estado anual."
                className="min-w-0"
            >
                {totalAthletes > 0 ? (
                    <div className="relative h-60 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart
                                accessibilityLayer
                                aria-label="Distribución de atletas por estado"
                            >
                                <Pie
                                    data={visibleAthletes}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="65%"
                                    outerRadius="90%"
                                    stroke="var(--card)"
                                    strokeWidth={3}
                                    isAnimationActive={false}
                                >
                                    {visibleAthletes.map((item) => (
                                        <Cell
                                            key={item.name}
                                            fill={item.fill}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    itemStyle={{
                                        color: 'var(--card-foreground)',
                                    }}
                                    formatter={(value) => [
                                        formatCount(Number(value)),
                                        'Atletas',
                                    ]}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div
                            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
                            aria-hidden="true"
                        >
                            <span className="text-3xl font-semibold tabular-nums">
                                {formatCount(totalAthletes)}
                            </span>
                            <span className="text-muted-foreground text-sm">
                                Atletas
                            </span>
                        </div>
                    </div>
                ) : (
                    <p className="text-muted-foreground flex min-h-40 items-center justify-center rounded-lg border border-dashed p-4 text-center text-sm">
                        No hay expedientes de atletas registrados para este
                        período.
                    </p>
                )}
                <dl
                    className="space-y-3"
                    aria-label="Cantidades de atletas por estado"
                >
                    {athletes.map((item) => (
                        <div
                            key={item.name}
                            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm"
                        >
                            <dt className="flex items-center gap-2">
                                <span
                                    className="size-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: item.fill }}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </dt>
                            <dd className="font-medium tabular-nums">
                                {formatCount(item.value)}
                                {totalAthletes > 0 && (
                                    <span className="text-muted-foreground ml-2 font-normal">
                                        (
                                        {percent.format(
                                            item.value / totalAthletes,
                                        )}
                                        )
                                    </span>
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>
            </RecordSection>
            <RecordSection
                title="Medallas registradas"
                description="Historial individual y medallas de resultados finales por evento. Solo se suman cantidades conocidas."
                className="min-w-0"
            >
                {medals.total > 0 ? (
                    <div className="h-60 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={medalCounts}
                                accessibilityLayer
                                aria-label="Medallas de oro, plata y bronce"
                                margin={{
                                    top: 24,
                                    right: 12,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    vertical={false}
                                    stroke="var(--border)"
                                />
                                <XAxis
                                    dataKey="name"
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{
                                        fill: 'var(--muted-foreground)',
                                        fontSize: 12,
                                    }}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    domain={[0, 'auto']}
                                    tickLine={false}
                                    axisLine={false}
                                    width={40}
                                    tick={{
                                        fill: 'var(--muted-foreground)',
                                        fontSize: 12,
                                    }}
                                    tickFormatter={formatCount}
                                />
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    itemStyle={{
                                        color: 'var(--card-foreground)',
                                    }}
                                    cursor={{ fill: 'var(--muted)' }}
                                    formatter={(value) => [
                                        formatCount(Number(value)),
                                        'Medallas',
                                    ]}
                                />
                                <Bar
                                    dataKey="value"
                                    name="Medallas"
                                    fill="var(--chart-1)"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={64}
                                    isAnimationActive={false}
                                >
                                    <LabelList
                                        dataKey="value"
                                        position="top"
                                        fill="var(--foreground)"
                                        formatter={(value) =>
                                            formatCount(Number(value))
                                        }
                                    />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="text-muted-foreground flex min-h-40 items-center justify-center rounded-lg border border-dashed p-4 text-center text-sm">
                        No hay medallas registradas para este período. Esto no
                        certifica ausencia de actividad.
                    </p>
                )}
                <dl
                    className="grid grid-cols-3 gap-3"
                    aria-label="Cantidades de medallas por tipo"
                >
                    {medalCounts.map((item) => (
                        <div key={item.name}>
                            <dt className="text-muted-foreground text-sm">
                                {item.name}
                            </dt>
                            <dd className="text-xl font-semibold tabular-nums">
                                {formatCount(item.value)}
                            </dd>
                        </div>
                    ))}
                </dl>
                {medals.records_with_unknown_medals > 0 && (
                    <p className="text-muted-foreground text-sm">
                        {formatCount(medals.records_with_unknown_medals)}{' '}
                        registros tienen cantidades de medallas sin completar.
                        El total incluye únicamente las cantidades conocidas.
                    </p>
                )}
            </RecordSection>
        </div>
    );
}
