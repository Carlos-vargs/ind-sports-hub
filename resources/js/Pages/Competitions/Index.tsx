import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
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
import { YearPicker } from '@/components/ui/year-picker';
import AppLayout from '@/layouts/app-layout';
import routes from '@/routes/competitions';
import calendarRoutes from '@/routes/federations/calendar';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { CompetitionRecord, FederationOption, formatDate } from './types';

const months = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
];
export default function Index({
    competitions,
    filters,
    federations,
    types,
    canCreate,
    currentYear,
    pending,
    statuses,
    canViewExpenses,
}: {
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
        year: number;
        month: number | null;
        federation_id: number | null;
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
}) {
    const { errors } = usePage().props;
    const [name, setName] = useState(filters.q ?? '');
    const [year, setYear] = useState(String(filters.year));
    const [month, setMonth] = useState(
        filters.month ? String(filters.month) : '',
    );
    const [federation, setFederation] = useState(
        filters.federation_id ? String(filters.federation_id) : '',
    );
    const [includes, setIncludes] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const apply = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            routes.index.url(),
            {
                year,
                ...(name.trim() ? { q: name.trim() } : {}),
                ...(month ? { month } : {}),
                ...(federation ? { federation_id: federation } : {}),
            },
            {
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };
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
                            Planificación anual y consulta mensual de
                            competencias registradas.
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
                <Card className="dark:bg-card bg-white shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-5"
                            onSubmit={apply}
                        >
                            <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-1">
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
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="calendar-year">Año</Label>
                                <YearPicker
                                    id="calendar-year"
                                    label="Año"
                                    maxYear={currentYear}
                                    error={Boolean(errors.year)}
                                    describedBy={
                                        errors.year
                                            ? 'calendar-year-error'
                                            : undefined
                                    }
                                    value={year}
                                    onChange={setYear}
                                    disabled={loading}
                                />
                                <InputError
                                    id="calendar-year-error"
                                    message={errors.year}
                                />
                            </div>
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="calendar-month">Mes</Label>
                                <Select
                                    value={month || 'all'}
                                    onValueChange={(value) =>
                                        setMonth(value === 'all' ? '' : value)
                                    }
                                    disabled={loading}
                                >
                                    <SelectTrigger
                                        id="calendar-month"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Todo el año" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todo el año
                                        </SelectItem>
                                        {months.map((m, i) => (
                                            <SelectItem
                                                key={m}
                                                value={String(i + 1)}
                                            >
                                                {m}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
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
                            <FilterActions>
                                <Button disabled={loading}>
                                    {loading
                                        ? 'Consultando…'
                                        : 'Consultar calendario'}
                                </Button>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                {(filters.federation_id || federations.length === 1) && (
                    <Card className="dark:bg-card bg-white shadow-none">
                        <CardContent className="space-y-3">
                            <h3 className="font-medium">
                                Exportar calendario de{' '}
                                {
                                    federations.find(
                                        (f) =>
                                            f.id ===
                                            (filters.federation_id ??
                                                federations[0]?.id),
                                    )?.acronym
                                }
                            </h3>
                            <div className="flex flex-wrap gap-4">
                                {[
                                    ['participants', 'Participantes'],
                                    ['results', 'Resultados'],
                                    ...(canViewExpenses
                                        ? [['expenses', 'Gastos']]
                                        : []),
                                ].map(([key, label]) => (
                                    <label
                                        key={key}
                                        className="flex items-center gap-2 text-sm"
                                    >
                                        <Checkbox
                                            checked={includes.includes(key)}
                                            onCheckedChange={(checked) =>
                                                setIncludes(
                                                    checked === true
                                                        ? [...includes, key]
                                                        : includes.filter(
                                                              (v) => v !== key,
                                                          ),
                                                )
                                            }
                                        />
                                        {label}
                                    </label>
                                ))}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button variant="outline" asChild>
                                    <a
                                        href={calendarRoutes.excel.url(
                                            filters.federation_id ??
                                                federations[0].id,
                                            {
                                                query: {
                                                    year: filters.year,
                                                    ...(filters.q
                                                        ? { q: filters.q }
                                                        : {}),
                                                    ...(filters.month
                                                        ? {
                                                              month: filters.month,
                                                          }
                                                        : {}),
                                                    include: includes,
                                                },
                                            },
                                        )}
                                    >
                                        Descargar Excel
                                    </a>
                                </Button>
                                <Button variant="outline" asChild>
                                    <a
                                        href={calendarRoutes.pdf.url(
                                            filters.federation_id ??
                                                federations[0].id,
                                            {
                                                query: {
                                                    year: filters.year,
                                                    ...(filters.q
                                                        ? { q: filters.q }
                                                        : {}),
                                                    ...(filters.month
                                                        ? {
                                                              month: filters.month,
                                                          }
                                                        : {}),
                                                    include: includes,
                                                },
                                            },
                                        )}
                                    >
                                        Descargar PDF
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}
                <p className="text-muted-foreground text-sm" role="status">
                    {competitions.total} competencias registradas ·{' '}
                    {filters.month ? months[filters.month - 1] : 'Todo el año'}{' '}
                    {filters.year}
                </p>
                {competitions.data.length ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {competitions.data.map((c) => (
                            <Card
                                key={c.id}
                                className="dark:bg-card bg-white shadow-none"
                            >
                                <CardContent className="space-y-3">
                                    <p className="text-muted-foreground text-sm">
                                        {formatDate(c.scheduled_on)}
                                        {c.ends_on &&
                                        c.ends_on !== c.scheduled_on
                                            ? ` – ${formatDate(c.ends_on)}`
                                            : ''}{' '}
                                        · {statuses[c.status]}
                                        {c.date_precision === 'tentative'
                                            ? ' · Fecha tentativa'
                                            : ''}{' '}
                                        · {c.federation?.acronym}
                                    </p>
                                    <Link
                                        href={routes.show.url(c.id)}
                                        className="text-primary block font-semibold break-words underline underline-offset-4"
                                    >
                                        {c.title}
                                    </Link>
                                    <p className="text-muted-foreground text-sm">
                                        {c.types?.length
                                            ? c.types
                                                  .map((t) => types[t])
                                                  .join(' · ')
                                            : 'Tipo sin registrar'}
                                    </p>
                                </CardContent>
                            </Card>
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
                                <Link href={competitions.prev_page_url}>
                                    Anterior
                                </Link>
                            </Button>
                        )}
                        {competitions.next_page_url && (
                            <Button variant="outline" asChild>
                                <Link href={competitions.next_page_url}>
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
                                <Card
                                    key={c.id}
                                    className="dark:bg-card bg-white"
                                >
                                    <CardContent>
                                        <Link
                                            href={routes.show.url(c.id)}
                                            className="font-medium underline"
                                        >
                                            {c.title}
                                        </Link>
                                        <p className="text-muted-foreground mt-2 text-sm">
                                            {c.federation?.acronym} · Fecha
                                            pendiente · {statuses[c.status]}
                                        </p>
                                        <p className="mt-2 text-sm">
                                            {c.planning_notes}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                        <div className="flex gap-3">
                            {pending.prev_page_url && (
                                <Link href={pending.prev_page_url}>
                                    Anteriores pendientes
                                </Link>
                            )}
                            {pending.next_page_url && (
                                <Link href={pending.next_page_url}>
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
