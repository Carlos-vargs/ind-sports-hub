import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import federationRoutes from '@/routes/federations';
import { Head, Link } from '@inertiajs/react';
import { Building2, MapPin, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

type Federation = {
    id: number;
    name: string;
    acronym: string;
    headquarters: string;
    description: string;
    logo_url: string | null;
};

const identityStyles = [
    'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
    'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200',
    'bg-stone-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200',
    'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    'bg-zinc-200 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200',
    'bg-secondary text-secondary-foreground',
];

export default function Index({
    federations,
    canCreateFederation,
}: {
    federations: Federation[];
    canCreateFederation: boolean;
}) {
    const [query, setQuery] = useState('');
    const filteredFederations = useMemo(() => {
        const normalizedQuery = query.trim().toLocaleLowerCase('es-NI');

        if (!normalizedQuery) {
            return federations;
        }

        return federations.filter((federation) =>
            [
                federation.name,
                federation.acronym,
                federation.headquarters,
                federation.description,
            ].some((value) =>
                value.toLocaleLowerCase('es-NI').includes(normalizedQuery),
            ),
        );
    }, [federations, query]);

    return (
        <AppLayout title="Federaciones">
            <Head title="Federaciones" />

            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm">
                            Administración institucional
                        </p>
                        <h2 className="text-2xl font-semibold">Federaciones</h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Consulta las organizaciones deportivas registradas.
                        </p>
                    </div>

                    <div className="flex w-full flex-col-reverse gap-2 sm:flex-row md:w-auto">
                        <div className="relative w-full md:w-80">
                            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                            <Input
                                value={query}
                                onChange={(event) =>
                                    setQuery(event.target.value)
                                }
                                placeholder="Buscar federación"
                                aria-label="Buscar federación"
                                className="pl-9"
                            />
                        </div>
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

                {filteredFederations.length ? (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredFederations.map((federation, index) => (
                            <Link
                                key={federation.id}
                                href={federationRoutes.show.url(federation.id)}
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
                                                {federation.acronym.slice(0, 4)}
                                            </div>
                                        )}
                                        <CardTitle className="mt-4 text-lg">
                                            {federation.name}
                                        </CardTitle>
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
                            No encontramos federaciones
                        </h3>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Prueba con otro nombre, sigla o sede.
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
