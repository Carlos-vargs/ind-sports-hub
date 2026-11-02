import InputError from '@/Components/InputError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import federationRoutes from '@/routes/federations';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Building2,
    CircleHelp,
    Flag,
    LoaderCircle,
    MapPin,
    Medal,
    Plus,
    Search,
} from 'lucide-react';
import { FormEvent, useState } from 'react';

type Federation = {
    id: number;
    name: string;
    acronym: string;
    headquarters: string;
    description: string;
    logo_url: string | null;
    is_olympic: boolean | null;
};

const identityStyles = [
    'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
    'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
    'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200',
    'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    'bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
    'bg-secondary text-secondary-foreground',
];

const classifications = {
    olympic: 'Olímpicas',
    non_olympic: 'No olímpicas',
    unclassified: 'Sin clasificar',
};

type Filters = {
    q: string;
    classification: keyof typeof classifications | null;
};

export default function Index({
    federations,
    canCreateFederation,
    filters,
    federationCounts,
}: {
    federations: Federation[];
    canCreateFederation: boolean;
    filters: Filters;
    federationCounts: Record<'total' | keyof typeof classifications, number>;
}) {
    const { errors } = usePage().props;
    const [query, setQuery] = useState(filters.q);
    const [classification, setClassification] = useState(
        filters.classification ?? 'all',
    );
    const [loading, setLoading] = useState(false);
    const hasFilters = Boolean(filters.q || filters.classification);
    const visit = (clear = false) => {
        router.get(
            federationRoutes.index.url(),
            clear
                ? {}
                : {
                      ...(query.trim() ? { q: query.trim() } : {}),
                      ...(classification !== 'all' ? { classification } : {}),
                  },
            {
                preserveScroll: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };
    const apply = (event: FormEvent) => {
        event.preventDefault();
        visit();
    };

    return (
        <AppLayout title="Federaciones">
            <Head title="Federaciones" />

            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <h2 className="text-2xl font-semibold">Federaciones</h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Consulta las organizaciones deportivas registradas.
                        </p>
                    </div>

                    <div>
                        {canCreateFederation ? (
                            <Button asChild>
                                <Link href={federationRoutes.create.url()}>
                                    <Plus />
                                    Nueva federación
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                </div>

                <section
                    aria-label="Resumen de federaciones"
                    aria-busy={loading}
                    className="min-w-0"
                >
                    <Card className="gap-0 overflow-hidden py-0">
                        <div className="bg-border grid grid-cols-2 gap-px xl:grid-cols-4">
                            {[
                                {
                                    label: 'Total de federaciones',
                                    value: federationCounts.total,
                                    Icon: Building2,
                                    tone: 'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
                                },
                                {
                                    label: 'Olímpicas',
                                    value: federationCounts.olympic,
                                    Icon: Medal,
                                    tone: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
                                },
                                {
                                    label: 'No olímpicas',
                                    value: federationCounts.non_olympic,
                                    Icon: Flag,
                                    tone: 'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
                                },
                                {
                                    label: 'Sin clasificar',
                                    value: federationCounts.unclassified,
                                    Icon: CircleHelp,
                                    tone: 'bg-zinc-100 text-zinc-900 dark:bg-zinc-200 dark:text-zinc-950',
                                },
                            ].map(({ label, value, Icon, tone }) => (
                                <div
                                    key={label}
                                    role="group"
                                    aria-label={label}
                                    className="bg-card text-card-foreground row-span-2 grid min-w-0 grid-rows-subgrid gap-0"
                                >
                                    <div className="border-border flex items-center gap-2 border-b px-4 py-2">
                                        <div
                                            className={`flex size-7 shrink-0 items-center justify-center rounded-md ${tone}`}
                                        >
                                            <Icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </div>
                                        <h3 className="text-sm leading-snug font-medium">
                                            {label}
                                        </h3>
                                    </div>
                                    <div className="px-4 pt-3 pb-4">
                                        <p className="text-3xl font-semibold tabular-nums">
                                            {formatCount(value)}
                                        </p>
                                        <p className="text-muted-foreground mt-2 text-xs">
                                            {hasFilters
                                                ? 'Según los filtros aplicados'
                                                : 'En el catálogo autorizado'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </section>

                <Card className="dark:bg-card bg-white shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            onSubmit={apply}
                            className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]"
                        >
                            <div className="flex min-w-0 flex-col gap-2">
                                <Label htmlFor="federation-search">
                                    Buscar federación
                                </Label>
                                <div className="relative">
                                    <Search
                                        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="federation-search"
                                        value={query}
                                        onChange={(event) =>
                                            setQuery(event.target.value)
                                        }
                                        placeholder="Nombre, sigla, sede o descripción"
                                        maxLength={255}
                                        disabled={loading}
                                        className="pl-9"
                                        aria-invalid={Boolean(errors.q)}
                                        aria-describedby={
                                            errors.q
                                                ? 'federation-search-error'
                                                : undefined
                                        }
                                    />
                                </div>
                                <InputError
                                    id="federation-search-error"
                                    message={errors.q}
                                />
                            </div>
                            <div className="flex min-w-0 flex-col gap-2">
                                <Label htmlFor="federation-classification">
                                    Clasificación
                                </Label>
                                <Select
                                    value={classification}
                                    onValueChange={setClassification}
                                    disabled={loading}
                                >
                                    <SelectTrigger
                                        id="federation-classification"
                                        className="w-full"
                                        aria-invalid={Boolean(
                                            errors.classification,
                                        )}
                                        aria-describedby={
                                            errors.classification
                                                ? 'federation-classification-error'
                                                : undefined
                                        }
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todas las clasificaciones
                                        </SelectItem>
                                        {Object.entries(classifications).map(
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
                                    id="federation-classification-error"
                                    message={errors.classification}
                                />
                            </div>
                            <FilterActions>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="submit" disabled={loading}>
                                        {loading ? (
                                            <LoaderCircle
                                                className="animate-spin"
                                                aria-hidden="true"
                                            />
                                        ) : null}
                                        {loading
                                            ? 'Consultando…'
                                            : 'Aplicar filtros'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={loading}
                                        onClick={() => visit(true)}
                                    >
                                        Limpiar
                                    </Button>
                                </div>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>

                <div
                    aria-live="polite"
                    role="status"
                    className="text-muted-foreground text-sm"
                >
                    {loading
                        ? 'Consultando federaciones…'
                        : `${formatCount(federationCounts.total)} ${federationCounts.total === 1 ? 'federación encontrada' : 'federaciones encontradas'}`}
                </div>

                <section
                    aria-label="Catálogo de federaciones"
                    aria-busy={loading}
                >
                    {federations.length ? (
                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {federations.map((federation, index) => (
                                <Link
                                    key={federation.id}
                                    href={federationRoutes.show.url(
                                        federation.id,
                                    )}
                                    className="group focus-visible:ring-ring/50 block rounded-lg outline-none focus-visible:ring-3"
                                >
                                    <Card className="group-hover:border-foreground/30 h-full overflow-hidden rounded-lg shadow-none transition-colors">
                                        <CardHeader className="min-h-44 sm:min-h-52 xl:min-h-56">
                                            {federation.logo_url ? (
                                                <img
                                                    src={federation.logo_url}
                                                    alt={`Logotipo de ${federation.name}`}
                                                    className="size-12 rounded-lg border object-cover"
                                                />
                                            ) : (
                                                <div
                                                    className={`flex size-12 items-center justify-center rounded-lg text-sm font-semibold ${identityStyles[index % identityStyles.length]}`}
                                                    aria-hidden="true"
                                                >
                                                    {federation.acronym.slice(
                                                        0,
                                                        4,
                                                    )}
                                                </div>
                                            )}
                                            <CardTitle className="mt-4 text-lg">
                                                {federation.name}
                                            </CardTitle>
                                            <Badge
                                                variant="outline"
                                                className="w-fit"
                                            >
                                                {federation.is_olympic === null
                                                    ? 'Sin clasificar'
                                                    : federation.is_olympic
                                                      ? 'Olímpica'
                                                      : 'No olímpica'}
                                            </Badge>
                                            <CardDescription className="line-clamp-3 leading-6">
                                                {federation.description}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardFooter className="bg-muted/20 mt-auto justify-between border-t">
                                            <span className="text-muted-foreground flex min-w-0 items-center gap-2 text-sm">
                                                <MapPin className="size-4 shrink-0" />
                                                <span className="truncate">
                                                    {federation.headquarters}
                                                </span>
                                            </span>
                                            <Badge variant="secondary">
                                                {federation.acronym}
                                            </Badge>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
                            <Building2 className="text-muted-foreground size-8" />
                            <h3 className="mt-4 font-medium">
                                {hasFilters
                                    ? 'No encontramos federaciones'
                                    : 'No hay federaciones registradas'}
                            </h3>
                            <p className="text-muted-foreground mt-1 text-sm">
                                {hasFilters
                                    ? 'Prueba con otra búsqueda o limpia los filtros.'
                                    : 'Las federaciones aparecerán aquí cuando se registren y tengas acceso a ellas.'}
                            </p>
                        </div>
                    )}
                </section>
            </div>
        </AppLayout>
    );
}
