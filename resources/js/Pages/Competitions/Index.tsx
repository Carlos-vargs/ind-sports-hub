import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FilterActions } from '@/components/ui/filter-actions';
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
import { Head, Link, router, usePage } from '@inertiajs/react';
import { FormEvent, useState } from 'react';
import { CompetitionRecord, FederationOption } from './types';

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
        year: number;
        month: number | null;
        federation_id: number | null;
    };
    federations: FederationOption[];
    types: Record<string, string>;
    canCreate: boolean;
    currentYear: number;
}) {
    const { errors } = usePage().props;
    const [year, setYear] = useState(String(filters.year));
    const [month, setMonth] = useState(
        filters.month ? String(filters.month) : '',
    );
    const [federation, setFederation] = useState(
        filters.federation_id ? String(filters.federation_id) : '',
    );
    const [loading, setLoading] = useState(false);
    const apply = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            routes.index.url(),
            {
                year,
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
                <Card className="shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4"
                            onSubmit={apply}
                        >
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
                <p className="text-muted-foreground text-sm" role="status">
                    {competitions.total} competencias registradas ·{' '}
                    {filters.month ? months[filters.month - 1] : 'Todo el año'}{' '}
                    {filters.year}
                </p>
                {competitions.data.length ? (
                    <div className="grid gap-4 md:grid-cols-2">
                        {competitions.data.map((c) => (
                            <Card key={c.id} className="shadow-none">
                                <CardContent className="space-y-3">
                                    <p className="text-muted-foreground text-sm">
                                        {c.scheduled_on
                                            .split('-')
                                            .reverse()
                                            .join('/')}{' '}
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
                    <Card>
                        <CardContent className="text-muted-foreground py-12 text-center">
                            No hay competencias registradas en este período.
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
            </div>
        </AppLayout>
    );
}
