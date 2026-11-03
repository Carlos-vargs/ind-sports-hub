import { RecordSection } from '@/components/sports/record-fields';
import {
    annualMedals,
    annualStatusCounts,
    medalSeries,
} from '@/lib/athlete-profile';
import { formatCount } from '@/lib/display-number';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { type AthleteAchievement } from './AthleteAchievements';
import { type AthleteSeason } from './AthleteSeasons';
const tooltipStyle = {
    backgroundColor: 'var(--card)',
    borderColor: 'var(--border)',
    color: 'var(--card-foreground)',
    borderRadius: 8,
};
export default function AthleteCharts({
    history,
    seasons,
}: {
    history: AthleteAchievement[];
    seasons: AthleteSeason[];
}) {
    const medals = annualMedals(history);
    const statuses = annualStatusCounts(seasons);
    const visibleStatuses = statuses.filter((s) => s.value > 0);
    const hasKnownMedals = history.some((record) =>
        medalSeries.some(({ key }) => record[key] !== null),
    );
    return (
        <div className="grid min-w-0 gap-6 lg:grid-cols-2">
            <RecordSection
                title="Medallas por año"
                description="Cantidades conocidas del historial manual. Los resultados por evento se consultan por separado."
                className="min-w-0"
            >
                {hasKnownMedals ? (
                    <div className="h-60 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={medals}
                                accessibilityLayer
                                aria-label="Medallas del historial manual por año"
                                margin={{
                                    top: 12,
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
                                    dataKey="year"
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{
                                        fill: 'var(--muted-foreground)',
                                        fontSize: 12,
                                    }}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    width={36}
                                    tickLine={false}
                                    axisLine={false}
                                    tick={{
                                        fill: 'var(--muted-foreground)',
                                        fontSize: 12,
                                    }}
                                />
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    itemStyle={{
                                        color: 'var(--card-foreground)',
                                    }}
                                    cursor={{ fill: 'var(--muted)' }}
                                    formatter={(value) =>
                                        formatCount(Number(value))
                                    }
                                />
                                {medalSeries.map(({ key, label, color }) => (
                                    <Bar
                                        key={key}
                                        dataKey={key}
                                        name={label}
                                        stackId="medals"
                                        fill={color}
                                        maxBarSize={56}
                                        isAnimationActive={false}
                                    />
                                ))}
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">
                        Sin cantidades de medallas registradas en el historial
                        manual.
                    </p>
                )}
                <div
                    className="flex flex-wrap gap-4 text-sm"
                    aria-label="Leyenda de medallas"
                >
                    {medalSeries.map(({ key, label, color }) => (
                        <span key={key} className="flex items-center gap-2">
                            <span
                                className="size-2.5 rounded-full"
                                style={{ backgroundColor: color }}
                                aria-hidden="true"
                            />
                            {label}
                        </span>
                    ))}
                </div>
                {medals.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <caption className="text-muted-foreground mb-2 text-left">
                                Cantidades por año; «Sin registrar» indica
                                información desconocida.
                            </caption>
                            <thead>
                                <tr>
                                    <th scope="col" className="py-2 text-left">
                                        Año
                                    </th>
                                    {medalSeries.map(({ key, label }) => (
                                        <th
                                            key={key}
                                            scope="col"
                                            className="p-2 text-right"
                                        >
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {medals.map((row) => (
                                    <tr key={row.year} className="border-t">
                                        <th
                                            scope="row"
                                            className="py-2 text-left font-medium"
                                        >
                                            {row.year}
                                        </th>
                                        {medalSeries.map(({ key }) => (
                                            <td
                                                key={key}
                                                className="p-2 text-right tabular-nums"
                                            >
                                                {row[key] == null
                                                    ? 'Sin registrar'
                                                    : formatCount(
                                                          Number(row[key]),
                                                      )}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                {medals.some((row) => row.incomplete) && (
                    <p className="text-muted-foreground text-sm">
                        Hay registros con medallas sin completar. Las sumas
                        incluyen únicamente cantidades conocidas.
                    </p>
                )}
            </RecordSection>
            <RecordSection
                title="Trayectoria registrada"
                description="Distribución de registros anuales por estado. Un año puede tener registros de distintas federaciones."
                className="min-w-0"
            >
                {seasons.length ? (
                    <div className="relative h-60 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart
                                accessibilityLayer
                                aria-label="Distribución de registros anuales por estado"
                            >
                                <Pie
                                    data={visibleStatuses}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="65%"
                                    outerRadius="90%"
                                    stroke="var(--card)"
                                    strokeWidth={3}
                                    isAnimationActive={false}
                                >
                                    {visibleStatuses.map((s) => (
                                        <Cell key={s.name} fill={s.fill} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={tooltipStyle}
                                    itemStyle={{
                                        color: 'var(--card-foreground)',
                                    }}
                                    formatter={(value) => [
                                        formatCount(Number(value)),
                                        'Registros',
                                    ]}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div
                            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
                            aria-hidden="true"
                        >
                            <span className="text-3xl font-semibold tabular-nums">
                                {formatCount(seasons.length)}
                            </span>
                            <span className="text-muted-foreground text-sm">
                                Registros anuales
                            </span>
                        </div>
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">
                        Sin estados anuales registrados.
                    </p>
                )}
                <dl
                    className="space-y-3"
                    aria-label="Cantidades de registros por estado"
                >
                    {statuses.map((s) => (
                        <div
                            key={s.name}
                            className="flex flex-wrap justify-between gap-2 text-sm"
                        >
                            <dt className="flex items-center gap-2">
                                <span
                                    className="size-2.5 rounded-full"
                                    style={{ backgroundColor: s.fill }}
                                    aria-hidden="true"
                                />
                                {s.name}
                            </dt>
                            <dd className="font-medium tabular-nums">
                                {formatCount(s.value)}
                            </dd>
                        </div>
                    ))}
                </dl>
            </RecordSection>
        </div>
    );
}
