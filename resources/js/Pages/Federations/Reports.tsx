import InputError from '@/Components/InputError';
import { Badge } from '@/components/ui/badge';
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
import { ArrowRight, CalendarDays, FileText } from 'lucide-react';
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
    const [loading, setLoading] = useState(false);
    return (
        <AppLayout title="Informes anuales">
            <Head title="Informes anuales" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div>
                    <h2 className="text-2xl font-semibold">
                        Informes anuales por federación
                    </h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Consulta los datos consolidados de las federaciones a
                        las que tienes acceso.
                    </p>
                </div>
                <Card className="dark:bg-card bg-white shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            aria-label="Filtros de informes anuales"
                            aria-busy={loading}
                            className={`grid items-start gap-4 sm:grid-cols-[minmax(0,12rem)_auto] ${canFilterFederation ? 'lg:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto]' : ''}`}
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
                                    {
                                        preserveScroll: true,
                                        onStart: () => setLoading(true),
                                        onFinish: () => setLoading(false),
                                    },
                                );
                            }}
                        >
                            <div className="flex min-w-0 flex-col gap-2">
                                <Label htmlFor="report-year">Año</Label>
                                <YearPicker
                                    maxYear={currentYear}
                                    id="report-year"
                                    label="Año"
                                    value={selectedYear}
                                    onChange={setSelectedYear}
                                    disabled={loading}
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
                                <div className="flex min-w-0 flex-col gap-2 sm:col-span-2 sm:row-start-1 lg:col-span-1 lg:row-auto">
                                    <Label htmlFor="report-federation">
                                        Federación
                                    </Label>
                                    <Select
                                        value={selectedFederation}
                                        onValueChange={setSelectedFederation}
                                        disabled={loading}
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
                                <Button type="submit" disabled={loading}>
                                    {loading ? 'Consultando…' : 'Consultar'}
                                </Button>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {federations.map((federation) => (
                        <Card
                            key={federation.id}
                            className="bg-card min-w-0 shadow-none"
                        >
                            <CardHeader>
                                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                                        <CalendarDays
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        {year}
                                    </p>
                                    <Badge variant="secondary">
                                        Informe anual
                                    </Badge>
                                </div>
                                <CardTitle className="break-words">
                                    {federation.acronym}
                                </CardTitle>
                                <CardDescription className="break-words">
                                    {federation.name}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="mt-auto">
                                <Button
                                    asChild
                                    variant="outline"
                                    className="w-full sm:w-auto"
                                >
                                    <Link
                                        href={annualReport.url(federation.id, {
                                            query: { year },
                                        })}
                                    >
                                        Ver informe {year}
                                        <ArrowRight aria-hidden="true" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ))}
                </div>
                {federations.length === 0 && (
                    <Card className="bg-card shadow-none" role="status">
                        <CardContent className="flex items-start gap-3">
                            <FileText
                                className="text-muted-foreground size-5 shrink-0"
                                aria-hidden="true"
                            />
                            <p className="text-muted-foreground text-sm">
                                {canFilterFederation
                                    ? 'No hay federaciones para el filtro seleccionado.'
                                    : 'No tienes federaciones asignadas para consultar informes.'}
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </AppLayout>
    );
}
