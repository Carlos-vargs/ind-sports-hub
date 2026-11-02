import {
    excel as exportExcel,
    pdf as exportPdf,
} from '@/actions/App/Http/Controllers/FederationReportController';
import InputError from '@/Components/InputError';
import {
    categoryLabel,
    type SportsCategory,
} from '@/components/sports/category-select';
import EventResults, {
    EventResultSummary,
} from '@/components/sports/event-results';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import { RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FilterActions } from '@/components/ui/filter-actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { YearPicker } from '@/components/ui/year-picker';
import AppLayout from '@/layouts/app-layout';
import { formatAmount, formatCount } from '@/lib/display-number';
import budget from '@/routes/budget';
import federations from '@/routes/federations';
import history from '@/routes/federations/history';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    CircleAlert,
    Download,
    FileSpreadsheet,
    FileText,
    Medal,
    Trophy,
    Upload,
    UserCheck,
    Users,
} from 'lucide-react';
import { useId, useState } from 'react';

import AnnualReportCharts from './annual-report-charts';

type Report = {
    event_results: EventResultSummary[];
    declared_athletes_count: number | null;
    year: number;
    reported_athletes_count: number;
    active_athletes_count: number;
    inactive_athletes_count: number;
    unknown_status_count: number;
    high_performance_athletes_count: number;
    high_performance_with_achievements_count: number;
    unknown_high_performance_count: number;
    categories: SportsCategory[];
    medals: {
        gold_medals: number;
        silver_medals: number;
        bronze_medals: number;
        total: number;
        records_with_unknown_medals: number;
    };
    achievements: {
        id: number;
        athlete_id: number;
        athlete: string;
        category: string | null;
        achievements: string | null;
        results: string | null;
    }[];
    national_teams_count: number | null;
    national_events_count: number | null;
    international_events_count: number | null;
    national_ranking: string | null;
    international_ranking: string | null;
    expense_funding: Record<string, string>;
    accepted_budget: string;
    accepted_budget_usd: string;
    has_history: boolean;
    legacy: Record<string, string | number | null> | null;
};
export default function AnnualReport({
    federation,
    report,
    currentYear,
    canImport,
    canViewBudget,
}: {
    federation: { id: number; name: string; acronym: string };
    report: Report;
    currentYear: number;
    canImport: boolean;
    canViewBudget: boolean;
}) {
    const dialogFormId = useId();
    const [open, setOpen] = useState(false);
    const yearForm = useForm({ year: String(report.year) });
    const [achievementPage, setAchievementPage] = useState(0);
    const upload = useForm({ file: null as File | null });
    const [fileError, setFileError] = useState<string | null>(null);
    const stats = [
        {
            label: 'Atletas registrados en el período',
            value: report.reported_athletes_count,
            Icon: Users,
            iconClassName:
                'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
        },
        {
            label: 'Activos',
            value: report.active_athletes_count,
            Icon: UserCheck,
            iconClassName:
                'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
        },
        {
            label: 'Alto rendimiento confirmado',
            value: report.high_performance_athletes_count,
            Icon: Trophy,
            iconClassName:
                'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
        },
        {
            label: 'Total de medallas registradas',
            value: report.medals.total,
            Icon: Medal,
            iconClassName:
                'bg-red-100 text-red-900 dark:bg-red-200 dark:text-red-950',
        },
    ];
    return (
        <AppLayout title="Informe deportivo anual">
            <Head title={`Informe ${report.year} · ${federation.acronym}`} />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Button variant="ghost" asChild>
                    <Link href={federations.show.url(federation.id)}>
                        Volver a {federation.acronym}
                    </Link>
                </Button>
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-full min-w-0">
                        <h2 className="text-2xl font-semibold tabular-nums">
                            Informe deportivo anual
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm break-words">
                            {federation.name} · {report.year}
                        </p>
                        <div
                            className="mt-2 flex flex-wrap gap-1.5"
                            aria-label="Contexto del informe"
                        >
                            <Badge variant="secondary">Informe anual</Badge>
                            <Badge variant="outline">{report.year}</Badge>
                        </div>
                        <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
                            Consolidado desde el historial deportivo, las
                            competencias registradas y las asignaciones
                            aceptadas.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            className="border-emerald-300 bg-emerald-100 text-emerald-900 hover:bg-emerald-200 hover:text-emerald-950 dark:border-emerald-300 dark:bg-emerald-200 dark:text-emerald-950 dark:hover:bg-emerald-300"
                            asChild
                        >
                            <a
                                href={exportExcel.url(federation.id, {
                                    query: { year: report.year },
                                })}
                            >
                                <FileSpreadsheet />
                                Descargar Excel
                            </a>
                        </Button>
                        <Button
                            variant="outline"
                            className="border-red-300 bg-red-100 text-red-900 hover:bg-red-200 hover:text-red-950 dark:border-red-300 dark:bg-red-200 dark:text-red-950 dark:hover:bg-red-300"
                            asChild
                        >
                            <a
                                href={exportPdf.url(federation.id, {
                                    query: { year: report.year },
                                })}
                            >
                                <FileText />
                                Descargar PDF
                            </a>
                        </Button>
                        {canImport && (
                            <>
                                <Button variant="outline" asChild>
                                    <a
                                        href={history.template.url(
                                            federation.id,
                                        )}
                                    >
                                        <Download />
                                        Descargar plantilla
                                    </a>
                                </Button>
                                <Button
                                    onClick={() => {
                                        upload.clearErrors();
                                        setFileError(null);
                                        setOpen(true);
                                    }}
                                >
                                    <Upload />
                                    Subir historial
                                </Button>
                            </>
                        )}
                    </div>
                </div>
                <Card className="dark:bg-card bg-white shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            aria-label="Filtros del informe anual"
                            aria-busy={yearForm.processing}
                            className="grid items-start gap-4 sm:grid-cols-[minmax(0,12rem)_auto] sm:justify-start"
                            onSubmit={(event) => {
                                event.preventDefault();
                                yearForm.get(
                                    federations.annualReport.url(federation.id),
                                    { preserveState: false },
                                );
                            }}
                        >
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                                <Label htmlFor="annual-report-year">
                                    Año a consultar
                                </Label>
                                <YearPicker
                                    maxYear={currentYear}
                                    id="annual-report-year"
                                    label="Año a consultar"
                                    value={yearForm.data.year}
                                    onChange={(value) =>
                                        yearForm.setData('year', value)
                                    }
                                    error={Boolean(yearForm.errors.year)}
                                    describedBy={
                                        yearForm.errors.year
                                            ? 'annual-report-year-error'
                                            : undefined
                                    }
                                    disabled={yearForm.processing}
                                />
                                <InputError
                                    id="annual-report-year-error"
                                    message={yearForm.errors.year}
                                />
                            </div>
                            <FilterActions>
                                <Button
                                    type="submit"
                                    disabled={yearForm.processing}
                                >
                                    {yearForm.processing
                                        ? 'Consultando…'
                                        : 'Consultar'}
                                </Button>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                {!report.has_history && (
                    <Card
                        className="bg-card border-dashed shadow-none"
                        role="status"
                    >
                        <CardContent className="flex items-start gap-3">
                            <CircleAlert
                                className="text-muted-foreground size-5 shrink-0"
                                aria-hidden="true"
                            />
                            <p className="text-muted-foreground text-sm">
                                No hay historial deportivo estructurado para
                                este año. Los ceros muestran registros
                                disponibles y no certifican ausencia de
                                actividad.
                            </p>
                        </CardContent>
                    </Card>
                )}
                <section
                    aria-label="Resumen del informe anual"
                    aria-busy={yearForm.processing}
                    className="min-w-0"
                >
                    <Card className="gap-0 overflow-hidden py-0 shadow-none">
                        <div className="bg-border grid grid-cols-2 gap-px xl:grid-cols-4">
                            {stats.map(
                                ({ label, value, Icon, iconClassName }) => (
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
                                        <div className="px-4 pt-3 pb-4">
                                            <p className="text-3xl font-semibold tabular-nums">
                                                {formatCount(value)}
                                            </p>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </Card>
                </section>
                <Tabs
                    key={report.year}
                    defaultValue="summary"
                    className="gap-6"
                >
                    <TabsList
                        aria-label="Secciones del informe anual"
                        className="w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto [&_[data-slot=tabs-trigger]]:h-8"
                    >
                        <TabsTrigger value="summary">Resumen</TabsTrigger>
                        <TabsTrigger value="athletes">Atletas</TabsTrigger>
                        <TabsTrigger value="results">Resultados</TabsTrigger>
                        <TabsTrigger value="budget">Presupuesto</TabsTrigger>
                    </TabsList>
                    <TabsContent value="summary" className="space-y-6">
                        <AnnualReportCharts
                            totalAthletes={report.reported_athletes_count}
                            activeAthletes={report.active_athletes_count}
                            inactiveAthletes={report.inactive_athletes_count}
                            unknownStatus={report.unknown_status_count}
                            medals={report.medals}
                        />
                        <RecordSection title="Indicadores federativos">
                            <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {[
                                    [
                                        'Selecciones nacionales',
                                        report.national_teams_count,
                                    ],
                                    [
                                        'Eventos nacionales',
                                        report.national_events_count,
                                    ],
                                    [
                                        'Eventos internacionales',
                                        report.international_events_count,
                                    ],
                                    [
                                        'Ranking nacional federativo',
                                        report.national_ranking,
                                    ],
                                    [
                                        'Ranking internacional federativo',
                                        report.international_ranking,
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-muted-foreground text-sm">
                                            {label}
                                        </dt>
                                        <dd>
                                            {value == null
                                                ? 'Sin información registrada'
                                                : typeof value === 'number'
                                                  ? formatCount(value)
                                                  : value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="text-muted-foreground text-sm">
                                En el año actual, las selecciones corresponden a
                                las activas y los eventos al calendario
                                registrado. Los indicadores históricos pueden
                                proceder de la plantilla o del informe manual
                                anterior.
                            </p>
                        </RecordSection>
                        {report.legacy && (
                            <details className="bg-card rounded-lg border p-4">
                                <summary className="cursor-pointer font-medium">
                                    Informe manual anterior — conservación de
                                    datos
                                </summary>
                                <p className="text-muted-foreground my-3 text-sm">
                                    Estos datos no se suman a las cifras
                                    calculadas. Se conservan para revisar y
                                    trasladar el historial a registros
                                    estructurados.
                                </p>
                                <dl className="space-y-3">
                                    {[
                                        [
                                            'reported_athletes_count',
                                            'Atletas declarados',
                                        ],
                                        [
                                            'high_performance_athletes_count',
                                            'Alto rendimiento declarado',
                                        ],
                                        ['categories', 'Categorías en texto'],
                                        ['achievements', 'Logros en texto'],
                                        ['medals', 'Medallas en texto'],
                                        ['budget', 'Presupuesto en texto'],
                                    ].map(([key, label]) => (
                                        <div key={key}>
                                            <dt className="text-muted-foreground text-sm">
                                                {label}
                                            </dt>
                                            <dd className="break-words whitespace-pre-wrap">
                                                {report.legacy?.[key] ??
                                                    'Sin registrar'}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </details>
                        )}
                    </TabsContent>
                    <TabsContent value="athletes" className="space-y-6">
                        <div className="grid gap-6 lg:grid-cols-2">
                            <RecordSection
                                title="Expedientes del período"
                                description="Estado anual de los atletas registrados; el total declarado por la federación se presenta por separado."
                            >
                                <dl className="grid gap-4 sm:grid-cols-2">
                                    {[
                                        [
                                            'Expedientes registrados',
                                            report.reported_athletes_count,
                                        ],
                                        [
                                            'Activos',
                                            report.active_athletes_count,
                                        ],
                                        [
                                            'Inactivos',
                                            report.inactive_athletes_count,
                                        ],
                                        [
                                            'Sin estado registrado',
                                            report.unknown_status_count,
                                        ],
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <dt className="text-muted-foreground text-sm">
                                                {label}
                                            </dt>
                                            <dd className="text-2xl font-semibold tabular-nums">
                                                {formatCount(value)}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                                {report.declared_athletes_count !== null && (
                                    <p className="text-muted-foreground text-sm">
                                        Total declarado por la federación:{' '}
                                        {report.declared_athletes_count}. Los
                                        expedientes registrados se cuentan por
                                        separado.
                                    </p>
                                )}
                            </RecordSection>
                            <RecordSection
                                title="Alto rendimiento"
                                description="Información registrada en el estado anual y sus logros asociados."
                            >
                                <dl className="grid gap-4 sm:grid-cols-2">
                                    {[
                                        [
                                            'Alto rendimiento confirmado',
                                            report.high_performance_athletes_count,
                                        ],
                                        [
                                            'Alto rendimiento con logros',
                                            report.high_performance_with_achievements_count,
                                        ],
                                        [
                                            'Condición sin registrar',
                                            report.unknown_high_performance_count,
                                        ],
                                    ].map(([label, value]) => (
                                        <div key={label}>
                                            <dt className="text-muted-foreground text-sm">
                                                {label}
                                            </dt>
                                            <dd className="text-2xl font-semibold tabular-nums">
                                                {formatCount(value)}
                                            </dd>
                                        </div>
                                    ))}
                                </dl>
                            </RecordSection>
                        </div>
                        <RecordSection title="Categorías del período">
                            {report.categories.length ? (
                                <div className="flex flex-wrap gap-2">
                                    {report.categories.map((category) => (
                                        <Badge
                                            variant="secondary"
                                            key={category.id}
                                            className="h-auto min-h-5 max-w-full break-words whitespace-normal"
                                        >
                                            {categoryLabel(category)}
                                        </Badge>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-sm">
                                    No hay categorías asociadas al estado anual.
                                </p>
                            )}
                        </RecordSection>
                    </TabsContent>
                    <TabsContent value="results" className="space-y-6">
                        <RecordSection
                            title="Logros y resultados de los atletas"
                            description="Información obtenida directamente del historial individual."
                        >
                            {report.achievements.length ? (
                                <>
                                    <ul className="space-y-4">
                                        {report.achievements
                                            .slice(
                                                achievementPage * 20,
                                                (achievementPage + 1) * 20,
                                            )
                                            .map((item) => (
                                                <li
                                                    className="rounded-md border p-4"
                                                    key={item.id}
                                                >
                                                    <p className="font-medium break-words">
                                                        {item.athlete}
                                                        {item.category
                                                            ? ` · ${item.category}`
                                                            : ''}
                                                    </p>
                                                    {item.achievements && (
                                                        <p className="mt-2 whitespace-pre-wrap">
                                                            {item.achievements}
                                                        </p>
                                                    )}
                                                    {item.results && (
                                                        <p className="text-muted-foreground mt-2 whitespace-pre-wrap">
                                                            {item.results}
                                                        </p>
                                                    )}
                                                </li>
                                            ))}
                                    </ul>
                                    <div className="flex items-center gap-3">
                                        <Button
                                            variant="outline"
                                            disabled={achievementPage === 0}
                                            onClick={() =>
                                                setAchievementPage((p) => p - 1)
                                            }
                                        >
                                            Anterior
                                        </Button>
                                        <span className="text-sm">
                                            {achievementPage + 1} /{' '}
                                            {Math.ceil(
                                                report.achievements.length / 20,
                                            )}
                                        </span>
                                        <Button
                                            variant="outline"
                                            disabled={
                                                (achievementPage + 1) * 20 >=
                                                report.achievements.length
                                            }
                                            onClick={() =>
                                                setAchievementPage((p) => p + 1)
                                            }
                                        >
                                            Siguiente
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <p className="text-muted-foreground text-sm">
                                    Sin logros o resultados registrados para
                                    este año.
                                </p>
                            )}
                        </RecordSection>
                        <EventResults results={report.event_results} />
                    </TabsContent>
                    <TabsContent value="budget" className="space-y-6">
                        <RecordSection title="Presupuesto aceptado">
                            <p className="text-3xl font-semibold tabular-nums">
                                C$ {formatAmount(report.accepted_budget)}
                            </p>
                            <p className="text-xl font-semibold tabular-nums">
                                US$ {formatAmount(report.accepted_budget_usd)}
                            </p>
                            <p className="text-muted-foreground text-sm">
                                Suma de asignaciones aceptadas para el año{' '}
                                {report.year}. Las pendientes y canceladas se
                                excluyen. Los totales se mantienen separados por
                                moneda.
                            </p>
                            <div className="grid gap-2 text-sm sm:grid-cols-2">
                                {Object.entries(report.expense_funding).map(
                                    ([key, value]) => (
                                        <p key={key}>
                                            {
                                                (
                                                    {
                                                        consumed:
                                                            'Consumo de asignaciones del período',
                                                        available:
                                                            'Saldo de asignaciones del período',
                                                        executed:
                                                            'Ejecutado en eventos del año',
                                                        pending:
                                                            'Ejecutado pendiente de vinculación',
                                                    } as Record<string, string>
                                                )[key.split('_')[0]]
                                            }
                                            : {formatAmount(value)}{' '}
                                            {key.slice(-3)}
                                        </p>
                                    ),
                                )}
                            </div>
                            <p className="text-muted-foreground text-sm">
                                El consumo sigue el año de origen de la
                                asignación; la ejecución sigue el año del
                                evento. Se excluyen los datos simulados.
                            </p>
                            {canViewBudget && (
                                <Button variant="outline" asChild>
                                    <Link
                                        href={budget.index.url({
                                            query: {
                                                federation_id: federation.id,
                                            },
                                        })}
                                    >
                                        Consultar asignaciones
                                    </Link>
                                </Button>
                            )}
                        </RecordSection>
                    </TabsContent>
                </Tabs>
                {open && (
                    <Modal
                        title="Subir historial Excel"
                        description={`Seleccionaste ${federation.acronym}. La carga muestra una vista previa antes de guardar datos deportivos.`}
                        onClose={() => {
                            if (!upload.processing) setOpen(false);
                        }}
                    >
                        <form
                            id={dialogFormId}
                            noValidate
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                if (!fileError)
                                    upload.post(
                                        history.preview.url(federation.id),
                                        { forceFormData: true },
                                    );
                            }}
                        >
                            <Label htmlFor="historical-file">
                                Plantilla completada (.xlsx)
                            </Label>
                            <Input
                                id="historical-file"
                                type="file"
                                accept=".xlsx"
                                required
                                disabled={upload.processing}
                                onChange={(event) => {
                                    const file =
                                        event.target.files?.[0] ?? null;
                                    upload.setData('file', file);
                                    setFileError(
                                        file && file.size > 10 * 1024 * 1024
                                            ? 'El archivo debe pesar como máximo 10 MB.'
                                            : file &&
                                                !file.name
                                                    .toLowerCase()
                                                    .endsWith('.xlsx')
                                              ? 'Selecciona un archivo .xlsx.'
                                              : null,
                                    );
                                }}
                            />
                            <InputError
                                message={fileError ?? upload.errors.file}
                            />
                            <p className="text-muted-foreground text-sm">
                                Solo años históricos, hasta 5,000 filas por
                                hoja. Usa una referencia única por registro y
                                conserva la clave de cada atleta.
                            </p>
                            {upload.progress && (
                                <p role="status">
                                    Subiendo: {upload.progress.percentage}%
                                </p>
                            )}
                            <ModalActions>
                                <Button
                                    form={dialogFormId}
                                    type="submit"
                                    disabled={
                                        upload.processing ||
                                        !upload.data.file ||
                                        Boolean(fileError)
                                    }
                                >
                                    {upload.processing
                                        ? 'Validando…'
                                        : 'Validar y ver vista previa'}
                                </Button>
                            </ModalActions>
                        </form>
                    </Modal>
                )}
            </div>
        </AppLayout>
    );
}
