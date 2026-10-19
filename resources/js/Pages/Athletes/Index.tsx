import AthletePoints, {
    type AthletePointsData,
} from '@/components/sports/athlete-points';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import athletesRoutes from '@/routes/athletes';
import federationRoutes from '@/routes/federations';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

export default function Index({
    athletes,
    federations,
    filters,
    canFilterFederation,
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
    filters: {
        search: string;
        federation_id: number | null;
        status: 'active' | 'inactive' | null;
    };
}) {
    const [search, setSearch] = useState(filters.search);
    const [federation, setFederation] = useState(
        filters.federation_id ? String(filters.federation_id) : '',
    );
    const [status, setStatus] = useState<string>(filters.status ?? '');
    const [loading, setLoading] = useState(false);
    const submit = (event: FormEvent) => {
        event.preventDefault();
        router.get(
            athletesRoutes.index.url(),
            {
                ...(search ? { search } : {}),
                ...(canFilterFederation && federation
                    ? { federation_id: federation }
                    : {}),
                ...(status ? { status } : {}),
            },
            {
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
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
                <Card className="shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            onSubmit={submit}
                            className={`grid items-start gap-4 sm:grid-cols-2 ${canFilterFederation ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}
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
                                />
                            </div>
                            {canFilterFederation && (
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
                            </div>
                            <FilterActions>
                                <Button disabled={loading}>
                                    {loading
                                        ? 'Consultando…'
                                        : 'Consultar atletas'}
                                </Button>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                <p role="status" className="text-muted-foreground text-sm">
                    {athletes.total} atletas encontrados
                </p>
                {athletes.data.length ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {athletes.data.map((a) => (
                            <Card key={a.id} className="shadow-none">
                                <CardContent className="space-y-3">
                                    <Link
                                        href={federationRoutes.athletes.show.url(
                                            {
                                                federation: a.federation_id,
                                                athlete: a.id,
                                            },
                                        )}
                                        className="text-primary block font-semibold break-words underline underline-offset-4"
                                    >
                                        {a.first_name} {a.last_name}
                                    </Link>
                                    <p className="text-muted-foreground text-sm break-words">
                                        {a.federation.acronym} · {a.discipline}
                                        {a.category ? ` · ${a.category}` : ''}
                                    </p>
                                    <AthletePoints {...a} />
                                    <p className="text-sm">
                                        {a.status === 'active'
                                            ? 'Activo'
                                            : 'Inactivo'}
                                    </p>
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
