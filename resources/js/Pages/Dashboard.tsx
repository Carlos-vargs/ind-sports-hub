import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import { index as budgetIndex } from '@/routes/budget';
import { index as federationsIndex } from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    Activity,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    CircleUserRound,
    MapPinned,
    ShieldCheck,
    Trophy,
    Users,
} from 'lucide-react';

type Summary = {
    federations: number;
    activeAthletes: number;
    users: number;
    monthlyActivities: number;
};

type Discipline = {
    name: string;
    value: number;
};

type RecentAthlete = {
    id: number;
    name: string;
    initials: string;
    discipline: string;
    category: string | null;
    status: string;
    federation: {
        id: number;
        name: string;
        acronym: string;
    };
    registeredAt: string;
};

type RecentActivity = {
    id: number;
    title: string;
    federation: string;
    occurredAt: string;
};

type DemoData = {
    athleteTrend: Array<{ label: string; value: number }>;
    weeklyActivity: number[];
    upcomingEvents: number;
    regionalCoverage: number;
    completedProfiles: number;
    federationsReporting: number;
};

type DashboardProps = {
    access: {
        roles: string[];
        scope: string;
        federations: string[];
        canViewAthletes: boolean;
        canViewFederations: boolean;
        canViewBudget: boolean;
    };
    budgetSummary: { pending: number; accepted: number; cancelled: number };
    summary: Summary;
    disciplineDistribution: Discipline[];
    recentAthletes: RecentAthlete[];
    recentActivities: RecentActivity[];
    demo: DemoData;
};

const palette = [
    'bg-neutral-900 dark:bg-neutral-100',
    'bg-brand-orange',
    'bg-sky-600',
    'bg-emerald-600',
    'bg-neutral-500',
    'bg-neutral-300 dark:bg-neutral-700',
];

function MiniTrend({ values }: { values: number[] }) {
    const maximum = Math.max(...values);
    const minimum = Math.min(...values);
    const range = maximum - minimum || 1;
    const points = values
        .map((value, index) => {
            const x = (index / (values.length - 1)) * 92 + 4;
            const y = 36 - ((value - minimum) / range) * 28;

            return `${x},${y}`;
        })
        .join(' ');

    return (
        <svg
            aria-hidden="true"
            className="h-10 w-24"
            viewBox="0 0 100 44"
            preserveAspectRatio="none"
        >
            <polyline
                points={points}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
            />
        </svg>
    );
}

function MetricCard({
    label,
    value,
    detail,
    icon: Icon,
    trend,
}: {
    label: string;
    value: string | number;
    detail: string;
    icon: LucideIcon;
    trend: number[];
}) {
    return (
        <Card className="rounded-lg py-0">
            <CardHeader className="border-b py-4">
                <CardDescription>{label}</CardDescription>
                <CardAction>
                    <div className="bg-background flex size-8 items-center justify-center rounded-md border">
                        <Icon className="size-4" />
                    </div>
                </CardAction>
            </CardHeader>
            <CardContent className="flex min-h-28 items-end justify-between gap-4 py-4">
                <div>
                    <p className="text-3xl font-semibold tabular-nums">
                        {formatCount(value)}
                    </p>
                    <p className="text-muted-foreground mt-2 text-xs">
                        {detail}
                    </p>
                </div>
                <div className="text-brand-orange shrink-0">
                    <MiniTrend values={trend} />
                </div>
            </CardContent>
        </Card>
    );
}

function ProgressMetric({
    label,
    value,
    suffix = '%',
    progress = value,
}: {
    label: string;
    value: number;
    suffix?: string;
    progress?: number;
}) {
    return (
        <div className="border-r px-4 py-4 last:border-r-0">
            <p className="text-muted-foreground text-xs">{label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
                {formatCount(value)}
                {suffix}
            </p>
            <div className="bg-muted mt-3 h-1.5 overflow-hidden rounded-full">
                <div
                    className="bg-brand-orange h-full rounded-full"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                />
            </div>
        </div>
    );
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat('es-NI', {
        day: '2-digit',
        month: 'short',
    }).format(new Date(`${value}T12:00:00`));
}

export default function Dashboard({
    access,
    budgetSummary,
    summary,
    disciplineDistribution,
    recentAthletes,
    recentActivities,
    demo,
}: DashboardProps) {
    const maximumTrend = Math.max(
        ...demo.athleteTrend.map(({ value }) => value),
    );
    const totalDisciplines = disciplineDistribution.reduce(
        (total, discipline) => total + discipline.value,
        0,
    );

    return (
        <AppLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="mx-auto w-full max-w-[1600px] space-y-4">
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm">
                            {access.roles.join(' · ') ||
                                'Cuenta sin rol asignado'}
                        </p>
                        <h2 className="text-2xl font-semibold">
                            {access.canViewAthletes
                                ? 'Panorama deportivo'
                                : 'Resumen de gestión'}
                        </h2>
                    </div>
                    <Badge
                        variant="outline"
                        className="h-7 gap-1.5 rounded-md px-2.5"
                    >
                        <Activity className="size-3.5" />
                        Datos demostrativos
                    </Badge>
                </header>

                <p className="text-muted-foreground text-sm">
                    {access.scope}
                    {access.federations.length > 0
                        ? ` · ${access.federations.join(', ')}`
                        : ''}
                </p>
                {access.canViewBudget && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Asignaciones presupuestarias</CardTitle>
                            <CardDescription>
                                Movimientos dentro de tu acceso autorizado
                            </CardDescription>
                            <CardAction>
                                <Button asChild variant="outline">
                                    <Link href={budgetIndex().url}>
                                        Ver asignaciones
                                    </Link>
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="grid grid-cols-3 gap-4">
                            <div>
                                <p className="text-muted-foreground text-sm">
                                    Pendientes
                                </p>
                                <p className="text-2xl font-semibold">
                                    {formatCount(budgetSummary.pending)}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-sm">
                                    Aceptadas
                                </p>
                                <p className="text-2xl font-semibold">
                                    {formatCount(budgetSummary.accepted)}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-sm">
                                    Canceladas
                                </p>
                                <p className="text-2xl font-semibold">
                                    {formatCount(budgetSummary.cancelled)}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}
                {access.canViewAthletes && (
                    <>
                        <section className="grid gap-4 lg:grid-cols-3">
                            <MetricCard
                                label="Federaciones registradas"
                                value={summary.federations}
                                detail="Organizaciones en la plataforma"
                                icon={Trophy}
                                trend={[
                                    3,
                                    3,
                                    4,
                                    4,
                                    5,
                                    5,
                                    summary.federations || 6,
                                ]}
                            />
                            <MetricCard
                                label="Atletas activos"
                                value={summary.activeAthletes}
                                detail="+12.5% en la serie demo anual"
                                icon={Users}
                                trend={demo.athleteTrend.map(
                                    ({ value }) => value,
                                )}
                            />
                            <MetricCard
                                label="Actividad del mes"
                                value={summary.monthlyActivities}
                                detail={`${formatCount(demo.upcomingEvents)} eventos próximos · demo`}
                                icon={CalendarDays}
                                trend={demo.weeklyActivity}
                            />
                        </section>

                        <section className="grid gap-4 xl:grid-cols-[0.8fr_1.45fr_0.75fr]">
                            <Card className="rounded-lg py-0">
                                <CardHeader className="border-b py-4">
                                    <CardTitle>
                                        Atletas por disciplina
                                    </CardTitle>
                                    <CardDescription>
                                        Distribución de registros activos
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4 py-5">
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-3xl font-semibold tabular-nums">
                                                {formatCount(totalDisciplines)}
                                            </p>
                                            <p className="text-muted-foreground text-xs">
                                                atletas representados
                                            </p>
                                        </div>
                                        <CircleUserRound className="text-muted-foreground size-7" />
                                    </div>
                                    <div className="bg-muted flex h-3 overflow-hidden rounded-sm">
                                        {disciplineDistribution.map(
                                            (discipline, index) => (
                                                <div
                                                    key={discipline.name}
                                                    className={
                                                        palette[
                                                            index %
                                                                palette.length
                                                        ]
                                                    }
                                                    style={{
                                                        width: `${(discipline.value / Math.max(totalDisciplines, 1)) * 100}%`,
                                                    }}
                                                />
                                            ),
                                        )}
                                    </div>
                                    <div className="space-y-3">
                                        {disciplineDistribution.map(
                                            (discipline, index) => (
                                                <div
                                                    key={discipline.name}
                                                    className="flex items-center gap-2 text-sm"
                                                >
                                                    <span
                                                        className={`size-2 rounded-sm ${palette[index % palette.length]}`}
                                                    />
                                                    <span className="min-w-0 flex-1 truncate">
                                                        {discipline.name}
                                                    </span>
                                                    <span className="font-medium tabular-nums">
                                                        {formatCount(
                                                            discipline.value,
                                                        )}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-lg py-0">
                                <CardHeader className="border-b py-4">
                                    <CardTitle>Evolución de atletas</CardTitle>
                                    <CardDescription>
                                        Proyección demostrativa de 12 meses
                                    </CardDescription>
                                    <CardAction>
                                        <Badge
                                            variant="secondary"
                                            className="rounded-md"
                                        >
                                            Últimos 12 meses
                                        </Badge>
                                    </CardAction>
                                </CardHeader>
                                <CardContent className="py-5">
                                    <div className="mb-5 flex items-baseline gap-3">
                                        <p className="text-3xl font-semibold tabular-nums">
                                            {demo.athleteTrend.at(-1)?.value ??
                                                0}
                                        </p>
                                        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                                            +12.5%
                                        </p>
                                        <p className="text-muted-foreground text-xs">
                                            vs. período anterior
                                        </p>
                                    </div>
                                    <div className="grid h-52 grid-cols-12 items-end gap-2 border-b px-1">
                                        {demo.athleteTrend.map(
                                            ({ label, value }) => (
                                                <div
                                                    key={label}
                                                    className="group flex h-full min-w-0 flex-col items-center justify-end gap-2"
                                                >
                                                    <div
                                                        className="bg-brand-orange/75 group-hover:bg-brand-orange w-full max-w-8 rounded-t-sm transition-colors"
                                                        style={{
                                                            height: `${(value / maximumTrend) * 82}%`,
                                                        }}
                                                        title={`${label}: ${value} atletas`}
                                                    />
                                                    <span className="text-muted-foreground text-[10px] capitalize">
                                                        {label}
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-lg py-0">
                                <CardHeader className="border-b py-4">
                                    <CardTitle>Actividad reciente</CardTitle>
                                    <CardDescription>
                                        Últimos movimientos federativos
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="divide-y py-0">
                                    {recentActivities.length > 0 ? (
                                        recentActivities.map((activity) => (
                                            <div
                                                key={activity.id}
                                                className="flex gap-3 py-4"
                                            >
                                                <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md">
                                                    <CheckCircle2 className="size-4" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium">
                                                        {activity.title}
                                                    </p>
                                                    <p className="text-muted-foreground mt-1 text-xs">
                                                        {activity.federation} ·{' '}
                                                        {formatDate(
                                                            activity.occurredAt,
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-muted-foreground py-8 text-center text-sm">
                                            Sin actividad registrada
                                        </p>
                                    )}
                                </CardContent>
                            </Card>
                        </section>

                        <Card className="rounded-lg py-0">
                            <CardContent className="grid p-0 sm:grid-cols-2 xl:grid-cols-4">
                                <ProgressMetric
                                    label="Cobertura territorial · demo"
                                    value={demo.regionalCoverage}
                                />
                                <ProgressMetric
                                    label="Perfiles completos · demo"
                                    value={demo.completedProfiles}
                                />
                                <ProgressMetric
                                    label="Federaciones reportando"
                                    value={demo.federationsReporting}
                                    suffix={` / ${formatCount(Math.max(summary.federations, demo.federationsReporting))}`}
                                    progress={
                                        (demo.federationsReporting /
                                            Math.max(
                                                summary.federations,
                                                demo.federationsReporting,
                                            )) *
                                        100
                                    }
                                />
                                <div className="px-4 py-4">
                                    <p className="text-muted-foreground text-xs">
                                        Usuarios con acceso
                                    </p>
                                    <p className="mt-2 text-2xl font-semibold tabular-nums">
                                        {formatCount(summary.users)}
                                    </p>
                                    <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400">
                                        <ShieldCheck className="size-3.5" />
                                        Acceso administrado
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-lg py-0">
                            <CardHeader className="border-b py-4">
                                <CardTitle>
                                    Atletas incorporados recientemente
                                </CardTitle>
                                <CardDescription>
                                    Últimos registros de las federaciones
                                </CardDescription>
                                <CardAction>
                                    <Button asChild variant="ghost" size="sm">
                                        <Link href={federationsIndex().url}>
                                            Ver federaciones
                                            <ArrowUpRight data-icon="inline-end" />
                                        </Link>
                                    </Button>
                                </CardAction>
                            </CardHeader>
                            <CardContent className="overflow-x-auto p-0">
                                <table className="w-full min-w-[760px] text-left text-sm">
                                    <thead className="text-muted-foreground border-b text-xs">
                                        <tr>
                                            <th className="px-4 py-3 font-medium">
                                                Atleta
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Federación
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Disciplina
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Categoría
                                            </th>
                                            <th className="px-4 py-3 font-medium">
                                                Estado
                                            </th>
                                            <th className="px-4 py-3 text-right font-medium">
                                                Registro
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {recentAthletes.map((athlete) => (
                                            <tr
                                                key={athlete.id}
                                                className="hover:bg-muted/40"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="size-8">
                                                            <AvatarFallback className="text-xs">
                                                                {
                                                                    athlete.initials
                                                                }
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <span className="font-medium">
                                                            {athlete.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div>
                                                        <p className="font-medium">
                                                            {
                                                                athlete
                                                                    .federation
                                                                    .acronym
                                                            }
                                                        </p>
                                                        <p className="text-muted-foreground max-w-52 truncate text-xs">
                                                            {
                                                                athlete
                                                                    .federation
                                                                    .name
                                                            }
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    {athlete.discipline}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {athlete.category ??
                                                        'Sin categoría'}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge
                                                        variant="secondary"
                                                        className={
                                                            athlete.status ===
                                                            'active'
                                                                ? 'rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                                                                : 'rounded-md'
                                                        }
                                                    >
                                                        {athlete.status ===
                                                        'active'
                                                            ? 'Activo'
                                                            : 'Inactivo'}
                                                    </Badge>
                                                </td>
                                                <td className="text-muted-foreground px-4 py-3 text-right">
                                                    {formatDate(
                                                        athlete.registeredAt,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {recentAthletes.length === 0 && (
                                    <div className="text-muted-foreground flex min-h-32 items-center justify-center text-sm">
                                        Aún no hay atletas registrados
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </>
                )}
                <div className="text-muted-foreground flex items-center gap-2 text-xs">
                    <MapPinned className="size-3.5" />
                    Los indicadores marcados como demo se reemplazarán al
                    incorporar eventos y cobertura territorial.
                </div>
            </div>
        </AppLayout>
    );
}
