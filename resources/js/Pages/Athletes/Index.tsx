import InputError from '@/Components/InputError';
import type { AthletePointsData } from '@/components/sports/athlete-points';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    DateRangePicker,
    type DateRangeValue,
} from '@/components/ui/date-range-picker';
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
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import athletesRoutes from '@/routes/athletes';
import federationRoutes from '@/routes/federations';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Medal, UserCheck, Users, UserX } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import AthleteRank from './Partials/AthleteRank';

export default function Index({
    athletes,
    federations,
    filters,
    canFilterFederation,
    athleteCounts,
}: {
    athletes: {
        data: Array<
            AthletePointsData & {
                id: number;
                federation_id: number;
                first_name: string;
                last_name: string;
                discipline: string;
                category: string | null;
                status: 'active' | 'inactive';
                federation: { name: string; acronym: string };
            }
        >;
        total: number;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    federations: Array<{ id: number; name: string; acronym: string }>;
    canFilterFederation: boolean;
    athleteCounts: {
        total: number;
        active: number;
        inactive: number;
        elite: number;
    };
    filters: {
        search: string;
        federation_id: number | null;
        status: 'active' | 'inactive' | null;
        from: string | null;
        to: string | null;
    };
}) {
    const [search, setSearch] = useState(filters.search);
    const [federation, setFederation] = useState(
        filters.federation_id ? String(filters.federation_id) : '',
    );
    const [status, setStatus] = useState<string>(filters.status ?? '');
    const [loading, setLoading] = useState(false);
    const [period, setPeriod] = useState<DateRangeValue>({
        from: filters.from ?? '',
        to: filters.to ?? '',
    });
    const { errors } = usePage().props;
    const showFederation = canFilterFederation && federations.length > 1;
    useEffect(() => {
        setSearch(filters.search);
        setFederation(
            filters.federation_id ? String(filters.federation_id) : '',
        );
        setStatus(filters.status ?? '');
        setPeriod({ from: filters.from ?? '', to: filters.to ?? '' });
    }, [filters]);
    const visit = (query: Record<string, string>) =>
        router.get(athletesRoutes.index.url(), query, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    const submit = (event: FormEvent) => {
        event.preventDefault();
        visit({
            ...(search.trim() ? { search: search.trim() } : {}),
            ...(canFilterFederation && federation
                ? { federation_id: federation }
                : {}),
            ...(status ? { status } : {}),
            ...(period.from ? { from: period.from } : {}),
            ...(period.to ? { to: period.to } : {}),
        });
    };
    return (
        <AppLayout title="Atletas">
            <Head title="Atletas" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div>
                    <h2 className="text-2xl font-semibold">Atletas</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Consulta atletas activos e inactivos y su historial
                        deportivo.
                    </p>
                </div>
                <section
                    aria-label="Resumen de atletas"
                    aria-busy={loading}
                    className="space-y-2"
                >
                    <Card className="gap-0 overflow-hidden py-0 shadow-none">
                        <div className="bg-border grid grid-cols-2 gap-px xl:grid-cols-4">
                            {[
                                {
                                    key: 'total',
                                    label: 'Total de atletas',
                                    Icon: Users,
                                    tone: 'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
                                },
                                {
                                    key: 'active',
                                    label: 'Activos',
                                    Icon: UserCheck,
                                    tone: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
                                },
                                {
                                    key: 'inactive',
                                    label: 'Inactivos',
                                    Icon: UserX,
                                    tone: 'bg-stone-100 text-stone-900 dark:bg-stone-200 dark:text-stone-950',
                                },
                                {
                                    key: 'elite',
                                    label: 'Élite',
                                    Icon: Medal,
                                    tone: 'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
                                },
                            ].map(({ key, label, Icon, tone }) => (
                                <div
                                    key={key}
                                    role="group"
                                    aria-label={label}
                                    className="bg-card min-w-0"
                                >
                                    <div className="flex items-center gap-2 border-b px-4 py-2">
                                        <span
                                            className={`flex size-7 shrink-0 items-center justify-center rounded-md ${tone}`}
                                        >
                                            <Icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="min-w-0 text-sm font-medium break-words">
                                            {label}
                                        </h3>
                                    </div>
                                    <p className="px-4 py-3 text-3xl font-semibold tabular-nums">
                                        {formatCount(
                                            athleteCounts[
                                                key as keyof typeof athleteCounts
                                            ],
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Card>
                    <p className="text-muted-foreground text-xs">
                        Resumen por nombre o disciplina, federación y fechas. El
                        estado filtra solo el listado.
                    </p>
                </section>
                <Card className="shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            onSubmit={submit}
                            className={`grid items-start gap-4 sm:grid-cols-2 ${showFederation ? 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]' : 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)_auto]'}`}
                        >
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="athlete-search">
                                    Nombre o disciplina
                                </Label>
                                <Input
                                    id="athlete-search"
                                    type="search"
                                    maxLength={100}
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    disabled={loading}
                                    placeholder="Buscar por nombre o disciplina"
                                    aria-invalid={Boolean(errors.search)}
                                    aria-describedby={
                                        errors.search
                                            ? 'athlete-search-error'
                                            : undefined
                                    }
                                />
                                <InputError
                                    id="athlete-search-error"
                                    message={errors.search}
                                />
                            </div>
                            <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                                <DateRangePicker
                                    id="athlete-registration"
                                    label="Fecha de registro"
                                    compact
                                    value={period}
                                    onChange={setPeriod}
                                    disabled={loading}
                                    errors={{
                                        from: errors.from,
                                        to: errors.to,
                                    }}
                                />
                            </div>
                            {showFederation && (
                                <div className="flex flex-col gap-2">
                                    <Label htmlFor="athlete-federation">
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
                                            aria-invalid={Boolean(
                                                errors.federation_id,
                                            )}
                                            aria-describedby={
                                                errors.federation_id
                                                    ? 'athlete-federation-error'
                                                    : undefined
                                            }
                                            id="athlete-federation"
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
                                                    {f.acronym} · {f.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        id="athlete-federation-error"
                                        message={errors.federation_id}
                                    />
                                </div>
                            )}
                            <div className="flex flex-col gap-2">
                                <Label htmlFor="athlete-status">Estado</Label>
                                <Select
                                    value={status || 'all'}
                                    onValueChange={(value) =>
                                        setStatus(value === 'all' ? '' : value)
                                    }
                                    disabled={loading}
                                >
                                    <SelectTrigger
                                        aria-invalid={Boolean(errors.status)}
                                        aria-describedby={
                                            errors.status
                                                ? 'athlete-status-error'
                                                : undefined
                                        }
                                        id="athlete-status"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Activos e inactivos" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Activos e inactivos
                                        </SelectItem>
                                        <SelectItem value="active">
                                            Activo
                                        </SelectItem>
                                        <SelectItem value="inactive">
                                            Inactivo
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    id="athlete-status-error"
                                    message={errors.status}
                                />
                            </div>
                            <FilterActions>
                                <div className="flex flex-wrap gap-2">
                                    <Button disabled={loading}>
                                        {loading
                                            ? 'Consultando…'
                                            : 'Consultar atletas'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={loading}
                                        onClick={() => {
                                            setSearch('');
                                            setFederation('');
                                            setStatus('');
                                            setPeriod({ from: '', to: '' });
                                            visit({});
                                        }}
                                    >
                                        Limpiar
                                    </Button>
                                </div>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                <p role="status" className="text-muted-foreground text-sm">
                    {formatCount(athletes.total)} atletas encontrados
                </p>
                {athletes.data.length ? (
                    <div
                        aria-label="Listado de atletas"
                        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    >
                        {athletes.data.map((a) => (
                            <Card key={a.id} className="shadow-none">
                                <CardContent className="flex h-full min-w-0 flex-col gap-3">
                                    <div className="flex items-start justify-between gap-3">
                                        <Link
                                            href={federationRoutes.athletes.show.url(
                                                {
                                                    federation: a.federation_id,
                                                    athlete: a.id,
                                                },
                                            )}
                                            className="text-primary min-w-0 font-semibold break-words underline underline-offset-4"
                                        >
                                            {a.first_name} {a.last_name}
                                        </Link>
                                        <Badge
                                            variant={
                                                a.status === 'active'
                                                    ? 'success'
                                                    : 'secondary'
                                            }
                                        >
                                            {a.status === 'active'
                                                ? 'Activo'
                                                : 'Inactivo'}
                                        </Badge>
                                    </div>
                                    <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                                        <div className="min-w-0 space-y-1.5">
                                            <p
                                                className="text-muted-foreground text-xs font-medium break-words"
                                                title={a.federation.name}
                                            >
                                                {a.federation.acronym}
                                            </p>
                                            <p className="text-sm font-medium break-words">
                                                {a.discipline}
                                            </p>
                                            {a.category && (
                                                <p className="text-muted-foreground text-sm break-words">
                                                    {a.category}
                                                </p>
                                            )}
                                            {a.is_elite && (
                                                <Badge
                                                    variant="info"
                                                    aria-label="Atleta élite"
                                                >
                                                    <Medal aria-hidden="true" />
                                                    Élite
                                                </Badge>
                                            )}
                                        </div>
                                        <AthleteRank
                                            score_points={a.score_points}
                                            score_age_known={a.score_age_known}
                                        />
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="text-muted-foreground py-12 text-center">
                            No hay atletas que coincidan con la consulta.
                        </CardContent>
                    </Card>
                )}
                <nav
                    aria-label="Paginación de atletas"
                    className="flex flex-wrap items-center justify-between gap-4"
                >
                    <span className="text-sm">
                        Página {athletes.current_page} de {athletes.last_page}
                    </span>
                    <div className="flex gap-2">
                        {athletes.prev_page_url && (
                            <Button variant="outline" asChild>
                                <Link href={athletes.prev_page_url}>
                                    Anterior
                                </Link>
                            </Button>
                        )}
                        {athletes.next_page_url && (
                            <Button variant="outline" asChild>
                                <Link href={athletes.next_page_url}>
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
