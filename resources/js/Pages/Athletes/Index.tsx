import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import athletesRoutes from '@/routes/athletes';
import federationRoutes from '@/routes/federations';
import { Head, Link, router } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

export default function Index({
    athletes,
    federations,
    filters,
}: {
    athletes: {
        data: Array<{
            id: number;
            federation_id: number;
            first_name: string;
            last_name: string;
            discipline: string;
            category: string | null;
            status: 'active' | 'inactive';
            federation: { name: string; acronym: string };
        }>;
        total: number;
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    federations: Array<{ id: number; name: string; acronym: string }>;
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
                ...(federation ? { federation_id: federation } : {}),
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
                            onSubmit={submit}
                            className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
                        >
                            <div className="space-y-2">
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
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="athlete-federation">
                                    Federación
                                </Label>
                                <select
                                    id="athlete-federation"
                                    className="bg-background border-input h-10 w-full rounded-md border px-3 text-sm"
                                    value={federation}
                                    onChange={(e) =>
                                        setFederation(e.target.value)
                                    }
                                    disabled={loading}
                                >
                                    <option value="">
                                        Todas las federaciones
                                    </option>
                                    {federations.map((f) => (
                                        <option key={f.id} value={f.id}>
                                            {f.acronym} · {f.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="athlete-status">Estado</Label>
                                <select
                                    id="athlete-status"
                                    className="bg-background border-input h-10 w-full rounded-md border px-3 text-sm"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    disabled={loading}
                                >
                                    <option value="">
                                        Activos e inactivos
                                    </option>
                                    <option value="active">Activo</option>
                                    <option value="inactive">Inactivo</option>
                                </select>
                            </div>
                            <Button disabled={loading}>
                                {loading ? 'Consultando…' : 'Consultar atletas'}
                            </Button>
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
