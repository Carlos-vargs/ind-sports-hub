import InputError from '@/Components/InputError';
import { Availability, StatusState } from '@/components/status/status-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    DateRangePicker,
    type DateRangeValue,
} from '@/components/ui/date-range-picker';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FilterActions } from '@/components/ui/filter-actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import routes from '@/routes/competitions';
import calendarRoutes from '@/routes/federations/calendar';
import { type PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { parseISO } from 'date-fns';
import {
    ArrowDownRight,
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    CircleAlert,
    Clock3,
    Ellipsis,
    FileSpreadsheet,
    FileText,
} from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import {
    ActivityCounts,
    CompetitionRecord,
    FederationOption,
    activityStatusTone,
    formatDate,
} from './types';

const percentage = new Intl.NumberFormat('es-NI', {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: 'exceptZero',
});

function ActivityChange({
    current,
    previous,
    period,
}: {
    current: number;
    previous: number;
    period: string;
}) {
    const difference = current - previous;
    const neutral = previous === 0 || difference === 0;
    const Icon = neutral
        ? ArrowRight
        : difference > 0
          ? ArrowUpRight
          : ArrowDownRight;
    const tone = neutral
        ? 'text-muted-foreground'
        : difference > 0
          ? 'text-emerald-700 dark:text-emerald-400'
          : 'text-red-700 dark:text-red-400';
    return (
        <p
            className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs"
            aria-label={`${current} actividades frente a ${previous} en ${period}`}
        >
            <span
                className={`inline-flex items-center gap-1 font-medium ${tone}`}
            >
                <Icon className="size-3.5" aria-hidden="true" />
                <span>
                    {percentage.format(
                        previous === 0 ? 0 : difference / previous,
                    )}
                </span>
                <span className="sr-only">
                    {previous === 0 && current > 0
                        ? 'Sin base de comparación porcentual'
                        : neutral
                          ? 'Sin cambios'
                          : difference > 0
                            ? 'Aumentó'
                            : 'Disminuyó'}
                </span>
            </span>
            <span className="text-muted-foreground">
                vs. {period} ({formatCount(previous)})
            </span>
        </p>
    );
}

function ActivityCard({
    activity: c,
    statuses,
    types,
}: {
    activity: CompetitionRecord;
    statuses: Record<string, string>;
    types: Record<string, string>;
}) {
    return (
        <Card className="bg-card shadow-none">
            <CardContent className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                    <p className="text-muted-foreground min-w-0 text-sm break-words">
                        {c.scheduled_on ? (
                            <>
                                {formatDate(c.scheduled_on)}
                                {c.ends_on && c.ends_on !== c.scheduled_on
                                    ? ` – ${formatDate(c.ends_on)}`
                                    : ''}
                                {c.date_precision === 'tentative'
                                    ? ' · Fecha tentativa'
                                    : ''}
                            </>
                        ) : (
                            'Fecha pendiente'
                        )}
                        {' · '}
                        {c.federation?.acronym}
                    </p>
                    <Badge variant={activityStatusTone(c.status)}>
                        {statuses[c.status]}
                    </Badge>
                </div>
                <Link
                    href={routes.show.url(c.id)}
                    className="text-primary min-w-0 font-semibold break-words underline underline-offset-4"
                >
                    {c.title}
                </Link>
                {c.types?.length ? (
                    <div
                        className="flex flex-wrap gap-1.5"
                        aria-label="Tipos de competencia"
                    >
                        {c.types.map((type) => (
                            <Badge
                                key={type}
                                variant="secondary"
                                className="h-auto min-h-5 max-w-full break-words whitespace-normal"
                            >
                                {types[type] ?? type}
                            </Badge>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">
                        Tipo sin registrar
                    </p>
                )}
                {!c.scheduled_on && c.planning_notes && (
                    <p className="text-sm break-words">{c.planning_notes}</p>
                )}
            </CardContent>
        </Card>
    );
}

export default function Index({
    activityCounts,
    activityComparison,
    competitions,
    filters,
    federations,
    types,
    canCreate,
    pending,
    statuses,
    canViewExpenses,
    exportAvailability,
}: {
    activityCounts: ActivityCounts;
    activityComparison: { from: string; to: string; counts: ActivityCounts };
    competitions: {
        data: CompetitionRecord[];
        total: number;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    filters: {
        q: string;
        from: string;
        to: string;
        federation_id: number | null;
        status: string | null;
    };
    federations: FederationOption[];
    types: Record<string, string>;
    canCreate: boolean;
    currentYear: number;
    pending: {
        data: CompetitionRecord[];
        total: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    statuses: Record<string, string>;
    canViewExpenses: boolean;
    exportAvailability: Availability;
}) {
    const { errors, dateLimits, auth } = usePage<PageProps>().props;
    const canFilterFederation = auth.permissions.accessAllFederations;
    const [status, setStatus] = useState(filters.status ?? '');
    const [downloadFederation, setDownloadFederation] = useState('');
    const [name, setName] = useState(filters.q ?? '');
    const [period, setPeriod] = useState<DateRangeValue>({
        from: filters.from,
        to: filters.to,
    });
    const [federation, setFederation] = useState(
        filters.federation_id ? String(filters.federation_id) : '',
    );
    const [exportChoice, setExportChoice] = useState<{
        key: string;
        label: string;
    } | null>(null);
    const exportTrigger = useRef<HTMLButtonElement | null>(null);
    const exportFederation = federations.find(
        (f) =>
            f.id ===
            (canFilterFederation
                ? (filters.federation_id ??
                  (federations.length === 1 ? federations[0]?.id : null))
                : federations.length === 1
                  ? federations[0]?.id
                  : Number(downloadFederation)),
    );
    const exportQuery = {
        from: filters.from,
        to: filters.to,
        ...(filters.q ? { q: filters.q } : {}),
        ...(filters.status ? { status: filters.status } : {}),
        ...(exportChoice?.key ? { include: [exportChoice.key] } : {}),
    };
    const [loading, setLoading] = useState(false);
    const exportPending =
        name.trim() !== (filters.q ?? '') ||
        status !== (filters.status ?? '') ||
        period.from !== filters.from ||
        period.to !== filters.to ||
        (canFilterFederation &&
            federation !==
                (filters.federation_id ? String(filters.federation_id) : ''));
    const exportDisabled =
        loading ||
        federations.length === 0 ||
        (canFilterFederation && !exportFederation) ||
        exportPending ||
        exportAvailability.state !== 'available';
    const exportHelp =
        exportAvailability.state !== 'available'
            ? (exportAvailability.message ?? 'Reportes no disponibles')
            : loading
              ? 'Consultando calendario…'
              : federations.length === 0
                ? 'No hay federaciones disponibles'
                : exportPending
                  ? 'Consulta el calendario para descargar'
                  : canFilterFederation && !exportFederation
                    ? 'Filtra por federación para descargar'
                    : 'Descargar reportes';
    const exportAction = (
        <Button
            type="button"
            variant="outline"
            size="icon"
            ref={exportTrigger}
            aria-label="Descargar calendario"
            disabled={exportDisabled}
        >
            <Ellipsis aria-hidden="true" />
        </Button>
    );
    const apply = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            routes.index.url(),
            {
                from: period.from,
                to: period.to,
                ...(name.trim() ? { q: name.trim() } : {}),
                ...(status ? { status } : {}),
                ...(canFilterFederation && federation
                    ? { federation_id: federation }
                    : {}),
            },
            {
                preserveState: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };
    const comparisonLabel =
        activityComparison.from.endsWith('-01-01') &&
        activityComparison.to === `${activityComparison.from.slice(0, 4)}-12-31`
            ? activityComparison.from.slice(0, 4)
            : `${formatDate(activityComparison.from)} – ${formatDate(activityComparison.to)}`;

    return (
        <AppLayout title="Calendario y competencias">
            <Head title="Calendario y competencias" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h2 className="text-2xl font-semibold">
                            Calendario y competencias
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Planificación y consulta de competencias por
                            período.
                        </p>
                    </div>
                    {canCreate && (
                        <Button asChild>
                            <Link href={routes.create.url()}>
                                Nueva competencia
                            </Link>
                        </Button>
                    )}
                </div>
                <section
                    aria-label="Resumen de actividades"
                    aria-busy={loading}
                    className="min-w-0"
                >
                    <Card className="gap-0 overflow-hidden py-0">
                        <div className="bg-border grid grid-cols-2 gap-px xl:grid-cols-4">
                            {[
                                {
                                    label: 'Total de actividades',
                                    value: activityCounts.total,
                                    previous: activityComparison.counts.total,
                                    Icon: CalendarDays,
                                    iconClassName:
                                        'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
                                },
                                {
                                    label: 'Realizadas',
                                    value: activityCounts.completed,
                                    previous:
                                        activityComparison.counts.completed,
                                    Icon: CheckCircle2,
                                    iconClassName:
                                        'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
                                },
                                {
                                    label: 'Pendientes y planificadas',
                                    value:
                                        activityCounts.pending +
                                        activityCounts.planned,
                                    previous:
                                        activityComparison.counts.pending +
                                        activityComparison.counts.planned,
                                    Icon: Clock3,
                                    iconClassName:
                                        'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
                                },
                                {
                                    label: 'Suspendidas y canceladas',
                                    value:
                                        activityCounts.suspended +
                                        activityCounts.cancelled,
                                    previous:
                                        activityComparison.counts.suspended +
                                        activityComparison.counts.cancelled,
                                    Icon: CircleAlert,
                                    iconClassName:
                                        'bg-red-100 text-red-900 dark:bg-red-200 dark:text-red-950',
                                },
                            ].map(
                                ({
                                    label,
                                    value,
                                    previous,
                                    Icon,
                                    iconClassName,
                                }) => (
                                    <div
                                        key={label}
                                        role="group"
                                        aria-label={label}
                                        className="bg-card text-card-foreground row-span-2 grid min-w-0 grid-rows-subgrid gap-0"
                                    >
                                        <div className="border-border flex items-center gap-2 border-b px-4 py-2">
                                            <div
                                                className={`flex size-7 shrink-0 items-center justify-center rounded-md ${iconClassName}`}
                                            >
                                                <Icon
                                                    className="size-4"
                                                    aria-hidden="true"
                                                />
                                            </div>
                                            <h3 className="min-w-0 text-sm leading-snug font-medium">
                                                {label}
                                            </h3>
                                        </div>
                                        <div className="flex flex-1 flex-col gap-2 px-4 pt-3 pb-4">
                                            <p
                                                data-slot="activity-count"
                                                className="text-3xl font-semibold tabular-nums"
                                            >
                                                {formatCount(value)}
                                            </p>
                                            <ActivityChange
                                                current={value}
                                                previous={previous}
                                                period={comparisonLabel}
                                            />
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </Card>
                </section>
                <Card className="dark:bg-card bg-white shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            className={`grid items-start gap-4 sm:grid-cols-2 ${canFilterFederation ? 'xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(10rem,1fr)_minmax(0,1fr)_auto]' : 'xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(10rem,1fr)_auto]'}`}
                            onSubmit={apply}
                        >
                            <div className="flex flex-col gap-2 sm:col-span-2 xl:col-span-1">
                                <Label htmlFor="calendar-name">
                                    Nombre de la competencia
                                </Label>
                                <Input
                                    id="calendar-name"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                    placeholder="Buscar competencia"
                                    maxLength={255}
                                    disabled={loading}
                                    aria-invalid={Boolean(errors.q)}
                                    aria-describedby={
                                        errors.q
                                            ? 'calendar-name-error'
                                            : undefined
                                    }
                                />
                                <InputError
                                    id="calendar-name-error"
                                    message={errors.q}
                                />
                            </div>
                            <div className="sm:col-span-2 xl:col-span-1">
                                <DateRangePicker
                                    id="calendar-period"
                                    label="Período"
                                    compact
                                    value={period}
                                    onChange={setPeriod}
                                    minDate={parseISO(
                                        dateLimits.planning.minDate,
                                    )}
                                    maxDate={parseISO(
                                        dateLimits.planning.maxDate,
                                    )}
                                    errors={{
                                        from: errors.from,
                                        to: errors.to,
                                    }}
                                    disabled={loading}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="calendar-status">Estado</Label>
                                <Select
                                    value={status || 'all'}
                                    onValueChange={(value) =>
                                        setStatus(value === 'all' ? '' : value)
                                    }
                                    disabled={loading}
                                >
                                    <SelectTrigger
                                        id="calendar-status"
                                        className="w-full"
                                        aria-invalid={Boolean(errors.status)}
                                        aria-describedby={
                                            errors.status
                                                ? 'calendar-status-error'
                                                : undefined
                                        }
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todos los estados
                                        </SelectItem>
                                        {Object.entries(statuses).map(
                                            ([value, label]) => (
                                                <SelectItem
                                                    key={value}
                                                    value={value}
                                                >
                                                    {label}
                                                </SelectItem>
                                            ),
                                        )}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    id="calendar-status-error"
                                    message={errors.status}
                                />
                            </div>
                            {canFilterFederation && (
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="calendar-federation">
                                        Federación
                                    </Label>
                                    <Select
                                        value={federation || 'all'}
                                        onValueChange={(value) =>
                                            setFederation(
                                                value === 'all' ? '' : value,
                                            )
                                        }
                                        disabled={loading}
                                    >
                                        <SelectTrigger
                                            id="calendar-federation"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Todas las federaciones" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Todas las federaciones
                                            </SelectItem>
                                            {federations.map((f) => (
                                                <SelectItem
                                                    key={f.id}
                                                    value={String(f.id)}
                                                >
                                                    {f.acronym}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            <FilterActions>
                                <div className="flex items-center gap-2">
                                    <Button disabled={loading}>
                                        {loading
                                            ? 'Consultando…'
                                            : 'Consultar calendario'}
                                    </Button>
                                    <DropdownMenu>
                                        <TooltipProvider delayDuration={200}>
                                            <Tooltip
                                                key={
                                                    exportDisabled
                                                        ? 'disabled'
                                                        : 'enabled'
                                                }
                                            >
                                                <TooltipTrigger asChild>
                                                    {exportDisabled ? (
                                                        <span
                                                            className="focus-visible:ring-ring inline-flex rounded-md focus-visible:ring-2 focus-visible:outline-none"
                                                            tabIndex={0}
                                                            role="group"
                                                            aria-disabled="true"
                                                            aria-label="Ayuda de reportes"
                                                        >
                                                            {exportAction}
                                                        </span>
                                                    ) : (
                                                        <DropdownMenuTrigger
                                                            asChild
                                                        >
                                                            {exportAction}
                                                        </DropdownMenuTrigger>
                                                    )}
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    {exportHelp}
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                        <DropdownMenuContent
                                            align="end"
                                            className="min-w-48"
                                            onCloseAutoFocus={(event) => {
                                                if (exportChoice)
                                                    event.preventDefault();
                                            }}
                                        >
                                            <DropdownMenuLabel>
                                                Descargar
                                                {exportFederation
                                                    ? ` · ${exportFederation.acronym}`
                                                    : ''}
                                            </DropdownMenuLabel>
                                            {[
                                                {
                                                    key: '',
                                                    label: 'Calendario',
                                                },
                                                {
                                                    key: 'participants',
                                                    label: 'Participantes',
                                                },
                                                {
                                                    key: 'results',
                                                    label: 'Resultados',
                                                },
                                                ...(canViewExpenses
                                                    ? [
                                                          {
                                                              key: 'expenses',
                                                              label: 'Gastos',
                                                          },
                                                      ]
                                                    : []),
                                            ].map((choice) => (
                                                <DropdownMenuItem
                                                    key={choice.label}
                                                    onSelect={() =>
                                                        setExportChoice(choice)
                                                    }
                                                >
                                                    {choice.label}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </FilterActions>
                        </form>
                        {exportAvailability.state !== 'available' &&
                            (!canFilterFederation ||
                                filters.federation_id ||
                                federations.length === 1) && (
                                <StatusState
                                    variant={exportAvailability.state}
                                    title="Exportaciones no disponibles"
                                    description={exportAvailability.message}
                                />
                            )}
                    </CardContent>
                </Card>
                {exportChoice && (
                    <Dialog
                        open
                        onOpenChange={(open) => {
                            if (!open) setExportChoice(null);
                        }}
                    >
                        <DialogContent
                            onCloseAutoFocus={(event) => {
                                event.preventDefault();
                                exportTrigger.current?.focus();
                            }}
                        >
                            <DialogHeader>
                                <DialogTitle>
                                    Descargar {exportChoice.label.toLowerCase()}
                                </DialogTitle>
                                <DialogDescription>
                                    {exportFederation
                                        ? `${exportFederation.acronym} · `
                                        : ''}
                                    {formatDate(filters.from)} –{' '}
                                    {formatDate(filters.to)}. Elige el formato
                                    de descarga.
                                </DialogDescription>
                            </DialogHeader>
                            <p className="text-muted-foreground text-sm">
                                {exportChoice.key
                                    ? exportChoice.key === 'expenses'
                                        ? 'Incluye gastos, financiación y totales.'
                                        : `Incluye únicamente ${exportChoice.label.toLowerCase()}.`
                                    : 'Incluye el resumen de las actividades del calendario.'}
                            </p>
                            {!canFilterFederation && federations.length > 1 && (
                                <div className="space-y-2">
                                    <Label htmlFor="download-federation">
                                        Federación del reporte
                                    </Label>
                                    <Select
                                        value={downloadFederation}
                                        onValueChange={setDownloadFederation}
                                    >
                                        <SelectTrigger
                                            id="download-federation"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Selecciona una federación" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {federations.map((f) => (
                                                <SelectItem
                                                    key={f.id}
                                                    value={String(f.id)}
                                                >
                                                    {f.acronym} · {f.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            )}
                            {exportFederation && (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {[
                                        {
                                            label: 'PDF',
                                            route: calendarRoutes.pdf,
                                            Icon: FileText,
                                            className:
                                                'border-red-300 bg-red-100 text-red-900 hover:bg-red-200 hover:text-red-950 dark:border-red-300 dark:bg-red-200 dark:text-red-950 dark:hover:bg-red-300',
                                        },
                                        {
                                            label: 'Excel',
                                            route: calendarRoutes.excel,
                                            Icon: FileSpreadsheet,
                                            className:
                                                'border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200 hover:text-emerald-950 dark:border-emerald-300 dark:bg-emerald-200 dark:text-emerald-950 dark:hover:bg-emerald-300',
                                        },
                                    ].map(
                                        ({ label, route, Icon, className }) => (
                                            <Button
                                                key={label}
                                                variant="outline"
                                                size="lg"
                                                className={className}
                                                asChild
                                            >
                                                <a
                                                    href={route.url(
                                                        exportFederation.id,
                                                        {
                                                            query: exportQuery,
                                                        },
                                                    )}
                                                    onClick={() =>
                                                        setExportChoice(null)
                                                    }
                                                >
                                                    <Icon aria-hidden="true" />{' '}
                                                    Descargar {label}
                                                </a>
                                            </Button>
                                        ),
                                    )}
                                </div>
                            )}
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setExportChoice(null)}
                                >
                                    Cancelar
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                )}
                <p className="text-muted-foreground text-sm" role="status">
                    {formatCount(competitions.total)} actividades con fecha ·{' '}
                    {formatCount(pending.total)} por confirmar ·{' '}
                    {formatDate(filters.from)} – {formatDate(filters.to)}
                </p>
                {competitions.data.length ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {competitions.data.map((c) => (
                            <ActivityCard
                                key={c.id}
                                activity={c}
                                statuses={statuses}
                                types={types}
                            />
                        ))}
                    </div>
                ) : (
                    <Card className="dark:bg-card bg-white">
                        <CardContent className="text-muted-foreground py-12 text-center">
                            No hay competencias que coincidan con los filtros.
                        </CardContent>
                    </Card>
                )}
                <nav
                    aria-label="Paginación de competencias"
                    className="flex flex-wrap items-center justify-between gap-4"
                >
                    <span className="text-sm">
                        Página {competitions.current_page} de{' '}
                        {competitions.last_page}
                    </span>
                    <div className="flex gap-2">
                        {competitions.prev_page_url && (
                            <Button variant="outline" asChild>
                                <Link
                                    preserveState
                                    href={competitions.prev_page_url}
                                >
                                    Anterior
                                </Link>
                            </Button>
                        )}
                        {competitions.next_page_url && (
                            <Button variant="outline" asChild>
                                <Link
                                    preserveState
                                    href={competitions.next_page_url}
                                >
                                    Siguiente
                                </Link>
                            </Button>
                        )}
                    </div>
                </nav>
                {pending.total > 0 && (
                    <section className="space-y-4">
                        <h3 className="text-lg font-semibold">
                            Por confirmar ({pending.total})
                        </h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            {pending.data.map((c) => (
                                <ActivityCard
                                    key={c.id}
                                    activity={c}
                                    statuses={statuses}
                                    types={types}
                                />
                            ))}
                        </div>
                        <div className="flex gap-3">
                            {pending.prev_page_url && (
                                <Link
                                    preserveState
                                    href={pending.prev_page_url}
                                >
                                    Anteriores pendientes
                                </Link>
                            )}
                            {pending.next_page_url && (
                                <Link
                                    preserveState
                                    href={pending.next_page_url}
                                >
                                    Siguientes pendientes
                                </Link>
                            )}
                        </div>
                    </section>
                )}
            </div>
        </AppLayout>
    );
}
