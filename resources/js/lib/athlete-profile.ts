export function groupByYear<T extends { year: number }>(
    records: T[],
): [number, T[]][] {
    const years = new Map<number, T[]>();
    for (const record of records) {
        const entries = years.get(record.year) ?? [];
        entries.push(record);
        years.set(record.year, entries);
    }
    return [...years].sort(([a], [b]) => b - a);
}
export const medalSeries = [
    { key: 'gold_medals', label: 'Oro', color: 'var(--chart-1)' },
    { key: 'silver_medals', label: 'Plata', color: 'var(--chart-2)' },
    { key: 'bronze_medals', label: 'Bronce', color: 'var(--chart-4)' },
] as const;
type MedalRecord = { year: number } & Record<
    (typeof medalSeries)[number]['key'],
    number | null
>;
export function annualMedals(history: MedalRecord[]) {
    return groupByYear(history)
        .reverse()
        .map(([year, records]) => ({
            year,
            ...medalSeries.reduce(
                (totals, { key }) => {
                    const known = records
                        .map((record) => record[key])
                        .filter((value) => value !== null);
                    totals[key] = known.length
                        ? known.reduce((sum, value) => sum + value, 0)
                        : null;
                    return totals;
                },
                {
                    gold_medals: null,
                    silver_medals: null,
                    bronze_medals: null,
                } as Omit<MedalRecord, 'year'>,
            ),
            incomplete: records.some((record) =>
                medalSeries.some(({ key }) => record[key] === null),
            ),
        }));
}
export function annualStatusCounts(
    seasons: { status: 'active' | 'inactive' | null }[],
) {
    return [
        {
            name: 'Activos',
            value: seasons.filter((s) => s.status === 'active').length,
            fill: 'var(--chart-1)',
        },
        {
            name: 'Inactivos',
            value: seasons.filter((s) => s.status === 'inactive').length,
            fill: 'var(--chart-2)',
        },
        {
            name: 'Sin estado registrado',
            value: seasons.filter((s) => s.status === null).length,
            fill: 'var(--chart-4)',
        },
    ];
}
