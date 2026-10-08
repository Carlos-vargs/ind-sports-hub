import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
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
import { annualReport } from '@/routes/federations';
import reports from '@/routes/reports';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Reports({
    federations,
    year,
    currentYear,
    federationOptions,
    canFilterFederation,
    selectedFederationId,
}: {
    federations: Array<{ id: number; name: string; acronym: string }>;
    year: number;
    currentYear: number;
    federationOptions: Array<{ id: number; name: string; acronym: string }>;
    canFilterFederation: boolean;
    selectedFederationId: number | null;
}) {
    const { errors } = usePage().props;
    const [selectedYear, setSelectedYear] = useState(String(year));
    const [selectedFederation, setSelectedFederation] = useState(
        selectedFederationId ? String(selectedFederationId) : 'all',
    );
    return (
        <AppLayout title="Informes anuales">
            <Head title="Informes anuales" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Informes anuales por federación</CardTitle>
                        <CardDescription>
                            Consulta los datos consolidados de las federaciones
                            a las que tienes acceso.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            noValidate
                            className="flex flex-wrap items-start gap-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                router.get(
                                    reports.index.url(),
                                    {
                                        year: selectedYear,
                                        federation_id:
                                            canFilterFederation &&
                                            selectedFederation !== 'all'
                                                ? selectedFederation
                                                : undefined,
                                    },
                                    { preserveScroll: true },
                                );
                            }}
                        >
                            <div className="flex w-full flex-col gap-2 sm:w-40">
                                <Label htmlFor="report-year">Año</Label>
                                <YearPicker
                                    maxYear={currentYear}
                                    id="report-year"
                                    label="Año"
                                    value={selectedYear}
                                    onChange={setSelectedYear}
                                    error={Boolean(errors.year)}
                                    describedBy={
                                        errors.year
                                            ? 'report-year-error'
                                            : undefined
                                    }
                                />
                                {errors.year && (
                                    <p
                                        id="report-year-error"
                                        className="text-destructive text-sm"
                                    >
                                        {errors.year}
                                    </p>
                                )}
                            </div>
                            {canFilterFederation && (
                                <div className="flex w-full flex-col gap-2 sm:w-80">
                                    <Label htmlFor="report-federation">
                                        Federación
                                    </Label>
                                    <Select
                                        value={selectedFederation}
                                        onValueChange={setSelectedFederation}
                                    >
                                        <SelectTrigger
                                            id="report-federation"
                                            className="w-full"
                                            aria-invalid={Boolean(
                                                errors.federation_id,
                                            )}
                                            aria-describedby={
                                                errors.federation_id
                                                    ? 'report-federation-error'
                                                    : undefined
                                            }
                                        >
                                            <SelectValue placeholder="Todas las federaciones" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Todas las federaciones
                                            </SelectItem>
                                            {federationOptions.map(
                                                (federation) => (
                                                    <SelectItem
                                                        key={federation.id}
                                                        value={String(
                                                            federation.id,
                                                        )}
                                                    >
                                                        {federation.acronym} ·{' '}
                                                        {federation.name}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        id="report-federation-error"
                                        message={errors.federation_id}
                                    />
                                </div>
                            )}
                            <FilterActions>
                                <Button type="submit">Consultar</Button>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {federations.map((federation) => (
                        <Card key={federation.id}>
                            <CardHeader>
                                <CardTitle>{federation.acronym}</CardTitle>
                                <CardDescription>
                                    {federation.name}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Button asChild variant="outline">
                                    <Link
                                        href={annualReport.url(federation.id, {
                                            query: { year },
                                        })}
                                    >
                                        Ver informe {year}
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                {federations.length === 0 && (
                    <p className="text-muted-foreground text-sm">
                        {canFilterFederation
                            ? 'No hay federaciones para el filtro seleccionado.'
                            : 'No tienes federaciones asignadas para consultar informes.'}
                    </p>
                )}
            </div>
        </AppLayout>
    );
}
