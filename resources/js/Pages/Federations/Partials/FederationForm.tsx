import DocumentUpload, {
    type SavedDocument,
} from '@/components/sports/document-upload';
import {
    RecordField,
    RecordHistory,
    RecordSection,
    UnknownBoolean,
    type AnnualReport,
} from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import federationRoutes from '@/routes/federations';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';
const countFields = [
    ['national_teams_count', 'Selecciones nacionales'],
    ['reported_athletes_count', 'Atletas reportados'],
    ['national_events_count', 'Eventos nacionales'],
    ['international_events_count', 'Eventos internacionales'],
    ['registered_associations_count', 'Asociaciones deportivas registradas'],
    ['annual_trainings_count', 'Capacitaciones realizadas'],
    [
        'high_performance_athletes_count',
        'Atletas de alto rendimiento con logros',
    ],
] as const;
const textFields = [
    ['categories', 'Categorías'],
    ['medals', 'Medallas'],
    ['achievements', 'Logros deportivos'],
    ['budget', 'Presupuesto informado'],
    ['national_ranking', 'Ranking nacional'],
    ['international_ranking', 'Ranking internacional'],
] as const;
const reportKeys = [
    'year',
    ...countFields.map(([key]) => key),
    ...textFields.map(([key]) => key),
];
type Report = AnnualReport & Record<string, string | number | null>;
export type EditableFederation = {
    id: number;
    name: string;
    acronym: string;
    headquarters: string;
    description: string;
    is_olympic: boolean | null;
    documents: SavedDocument[];
    report: Report | null;
    history: Report[];
};
function reportValues(report?: Report | null): Record<string, string> {
    return Object.fromEntries(
        reportKeys.map((key) => [key, String(report?.[key] ?? '')]),
    );
}

export default function FederationForm({
    federation,
    documentTypes,
}: {
    federation?: EditableFederation;
    documentTypes: Record<string, string>;
}) {
    const form = useForm({
        name: federation?.name ?? '',
        acronym: federation?.acronym ?? '',
        headquarters: federation?.headquarters ?? '',
        description: federation?.description ?? '',
        is_olympic: federation?.is_olympic ?? (null as boolean | null),
        report: reportValues(federation?.report),
        documents: Object.fromEntries(
            Object.keys(documentTypes).map((key) => [key, null]),
        ) as Record<string, File | null>,
    });
    const { data, setData, errors, processing, progress } = form;
    const fieldError = (key: string) => (errors as Record<string, string>)[key];
    const setReport = (key: string, value: string) =>
        setData('report', { ...data.report, [key]: value });
    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        form.transform((values) => ({
            ...values,
            ...(federation ? { _method: 'patch' } : {}),
        }));
        form.post(
            federation
                ? federationRoutes.update.url(federation.id)
                : federationRoutes.store.url(),
            { forceFormData: true },
        );
    };
    const cancelUrl = federation
        ? federationRoutes.show.url(federation.id)
        : federationRoutes.index.url();
    return (
        <form onSubmit={submit} className="space-y-6">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-8">
                    <RecordSection
                        title="Información general"
                        description="Identificación y sede de la federación."
                    >
                        <div className="grid gap-5 md:grid-cols-2">
                            <RecordField
                                label="Nombre oficial"
                                value={data.name}
                                onChange={(value) => setData('name', value)}
                                error={errors.name}
                                required
                                disabled={processing}
                            />
                            <RecordField
                                label="Siglas"
                                value={data.acronym}
                                onChange={(value) =>
                                    setData('acronym', value.toUpperCase())
                                }
                                error={errors.acronym}
                                required
                                maxLength={20}
                                disabled={processing}
                            />
                        </div>
                        <RecordField
                            label="Sede"
                            value={data.headquarters}
                            onChange={(value) => setData('headquarters', value)}
                            error={errors.headquarters}
                            required
                            disabled={processing}
                        />
                        <RecordField
                            label="Descripción"
                            value={data.description}
                            onChange={(value) => setData('description', value)}
                            error={errors.description}
                            type="textarea"
                            required
                            maxLength={2000}
                            disabled={processing}
                        />
                    </RecordSection>
                    <RecordSection
                        title="Informe deportivo anual"
                        description="Registra únicamente información conocida. Un campo vacío significa que no hay dato registrado."
                    >
                        <RecordField
                            label="Año del informe"
                            value={data.report.year}
                            type="number"
                            onChange={(value) => setReport('year', value)}
                            error={fieldError('report.year')}
                            disabled={processing}
                        />
                        <div className="grid gap-5 md:grid-cols-2">
                            {countFields.map(([key, label]) => (
                                <RecordField
                                    key={key}
                                    label={label}
                                    type="number"
                                    value={data.report[key]}
                                    onChange={(value) => setReport(key, value)}
                                    error={fieldError(`report.${key}`)}
                                    disabled={processing}
                                />
                            ))}
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            {textFields.map(([key, label]) => (
                                <RecordField
                                    key={key}
                                    label={label}
                                    value={data.report[key]}
                                    type={
                                        [
                                            'medals',
                                            'achievements',
                                            'categories',
                                        ].includes(key)
                                            ? 'textarea'
                                            : 'text'
                                    }
                                    maxLength={
                                        [
                                            'national_ranking',
                                            'international_ranking',
                                        ].includes(key)
                                            ? 255
                                            : 5000
                                    }
                                    onChange={(value) => setReport(key, value)}
                                    error={fieldError(`report.${key}`)}
                                    disabled={processing}
                                />
                            ))}
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={() => setData('report', reportValues())}
                        >
                            Nuevo informe anual
                        </Button>
                    </RecordSection>
                    <div className="space-y-6">
                        {Object.entries(documentTypes).map(([type, title]) => (
                            <DocumentUpload
                                key={type}
                                title={title}
                                file={data.documents[type]}
                                saved={federation?.documents.find(
                                    (doc) => doc.type === type,
                                )}
                                error={fieldError(`documents.${type}`)}
                                disabled={processing}
                                onChange={(file) =>
                                    setData('documents', {
                                        ...data.documents,
                                        [type]: file,
                                    })
                                }
                            />
                        ))}
                    </div>
                    {fieldError('documents') && (
                        <p className="text-destructive text-sm">
                            {fieldError('documents')}
                        </p>
                    )}
                </div>
                <aside className="space-y-6 lg:col-span-4">
                    <RecordSection title="Clasificación deportiva">
                        <UnknownBoolean
                            label="¿Es olímpica?"
                            value={data.is_olympic}
                            onChange={(value) => setData('is_olympic', value)}
                            error={errors.is_olympic}
                            disabled={processing}
                        />
                    </RecordSection>
                    <RecordHistory
                        history={federation?.history ?? []}
                        disabled={processing}
                        onSelect={(year) =>
                            setData(
                                'report',
                                reportValues(
                                    federation?.history.find(
                                        (entry) => entry.year === year,
                                    ),
                                ),
                            )
                        }
                    />
                </aside>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={processing}>
                    {processing ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <Save />
                    )}
                    {federation ? 'Guardar cambios' : 'Crear federación'}
                </Button>
                <Button variant="outline" asChild>
                    <Link href={cancelUrl}>Cancelar</Link>
                </Button>
                {progress && (
                    <p role="status" className="text-muted-foreground text-sm">
                        Subiendo archivos: {progress.percentage}%
                    </p>
                )}
            </div>
        </form>
    );
}
