import { SavedDocument } from '@/components/sports/document-upload';
import { RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import routes from '@/routes/competitions';
import { Head, Link } from '@inertiajs/react';
import { CompetitionRecord } from './types';

export default function Show({
    competition: c,
    types,
    documents,
    documentTypes,
    canUpdate,
    canViewDocuments,
}: {
    competition: CompetitionRecord;
    types: Record<string, string>;
    documents: SavedDocument[];
    documentTypes: Record<string, string>;
    canUpdate: boolean;
    canViewDocuments: boolean;
}) {
    return (
        <AppLayout title={c.title}>
            <Head title={c.title} />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="ghost" asChild>
                        <Link
                            href={routes.index.url({
                                query: { year: c.scheduled_on.slice(0, 4) },
                            })}
                        >
                            Calendario y competencias
                        </Link>
                    </Button>
                    {canUpdate && (
                        <Button asChild>
                            <Link href={routes.edit.url(c.id)}>
                                Editar competencia
                            </Link>
                        </Button>
                    )}
                </div>
                <h2 className="text-2xl font-semibold break-words">
                    {c.title}
                </h2>
                <div className="grid gap-6 lg:grid-cols-12">
                    <div className="space-y-6 lg:col-span-8">
                        <RecordSection title="Planificación">
                            <dl className="space-y-4">
                                {[
                                    ['Federación', c.federation?.name],
                                    [
                                        'Fecha programada',
                                        c.scheduled_on
                                            .split('-')
                                            .reverse()
                                            .join('/'),
                                    ],
                                    [
                                        'Tipos',
                                        c.types
                                            ?.map((t) => types[t])
                                            .join(' · '),
                                    ],
                                    [
                                        'Notas de planificación',
                                        c.planning_notes,
                                    ],
                                    [
                                        'Motivo del cambio o mandato federativo',
                                        c.change_reason,
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-muted-foreground text-sm">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 break-words whitespace-pre-wrap">
                                            {value || 'Sin registrar'}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </RecordSection>
                        <RecordSection title="Seguimiento de ejecución">
                            <dl className="space-y-4">
                                {[
                                    [
                                        'Público asistente',
                                        c.attendance == null
                                            ? null
                                            : String(c.attendance),
                                    ],
                                    ['Resultados informados', c.results],
                                    [
                                        'Monto ejecutado informado',
                                        c.executed_amount,
                                    ],
                                    [
                                        'Pago de árbitros informado',
                                        c.referee_payment,
                                    ],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-muted-foreground text-sm">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 break-words whitespace-pre-wrap">
                                            {value ?? 'Sin registrar'}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </RecordSection>
                    </div>
                    {canViewDocuments && (
                        <div className="lg:col-span-4">
                            <RecordSection title="Documentación">
                                {documents.length ? (
                                    documents.map((d) => (
                                        <a
                                            key={d.id}
                                            href={d.url}
                                            className="text-primary block break-words underline underline-offset-4"
                                        >
                                            {documentTypes[d.type]}: descargar{' '}
                                            {d.name}
                                        </a>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground text-sm">
                                        No hay archivos registrados.
                                    </p>
                                )}
                            </RecordSection>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
