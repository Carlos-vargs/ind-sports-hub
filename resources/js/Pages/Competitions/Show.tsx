import { SportsCategory } from '@/components/sports/category-select';
import { SavedDocument } from '@/components/sports/document-upload';
import { RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import routes from '@/routes/competitions';
import { Head, Link } from '@inertiajs/react';
import { ReactNode, useState } from 'react';
import BulkEnrollment from './BulkEnrollment';
import Convocation from './Convocation';
import { ExpenseForm } from './RecordForms';
import TrialBrowser from './TrialBrowser';
import { CompetitionRecord, Expense, NamedOption, formatDate } from './types';

function Editor({ title, children }: { title: string; children: ReactNode }) {
    return (
        <details className="dark:bg-card rounded-lg border bg-white p-4">
            <summary className="cursor-pointer text-sm font-medium">
                {title}
            </summary>
            <div className="mt-4">{children}</div>
        </details>
    );
}
type Change = {
    id: number;
    action: string;
    reason: string | null;
    recorded_by: number | null;
    author: string | null;
    created_at: string;
};
export default function Show({
    competition: c,
    types,
    statuses,
    kinds,
    documents,
    documentTypes,
    canUpdate,
    canViewDocuments,
    categories,
    modalities,
    teams,
    linkedUsers,
    expenses,
    expenseTotals,
    canViewExpenses,
    canManageExpenses,
    changes,
    participantCounts,
    bulkSummary,
    bulkRequestKey,
}: {
    competition: CompetitionRecord;
    types: Record<string, string>;
    statuses: Record<string, string>;
    kinds: Record<string, string>;
    documents: SavedDocument[];
    documentTypes: Record<string, string>;
    canUpdate: boolean;
    canViewDocuments: boolean;
    categories: SportsCategory[];
    modalities: NamedOption[];
    teams: NamedOption[];
    linkedUsers: NamedOption[];
    expenses: Expense[];
    expenseTotals: Record<string, string>;
    canViewExpenses: boolean;
    canManageExpenses: boolean;
    changes: Change[];
    participantCounts: Record<string, number>;
    bulkRequestKey: string;
    bulkSummary: {
        participants_created: number;
        participants_omitted: number;
        entries_created: number;
        entries_omitted: number;
    } | null;
}) {
    const [enrolling, setEnrolling] = useState(false);
    return (
        <AppLayout title={c.title}>
            <Head title={c.title} />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="ghost" asChild>
                        <Link
                            href={routes.index.url({
                                query: {
                                    year: c.calendar_year,
                                    federation_id: c.federation_id,
                                },
                            })}
                        >
                            Calendario y actividades
                        </Link>
                    </Button>
                    {canUpdate && (
                        <Button asChild>
                            <Link href={routes.edit.url(c.id)}>
                                Editar actividad
                            </Link>
                        </Button>
                    )}
                </div>
                <div>
                    <h2 className="text-2xl font-semibold break-words">
                        {c.title}
                    </h2>
                    <p className="text-muted-foreground mt-2">
                        {c.federation?.name} · {formatDate(c.scheduled_on)}
                        {c.ends_on && c.ends_on !== c.scheduled_on
                            ? ` – ${formatDate(c.ends_on)}`
                            : ''}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <Badge variant="outline">{statuses[c.status]}</Badge>
                        <Badge variant="outline">
                            {kinds[c.activity_kind]}
                        </Badge>
                        {c.date_precision === 'tentative' && (
                            <Badge variant="outline">Fecha tentativa</Badge>
                        )}
                    </div>
                </div>
                {bulkSummary && (
                    <p
                        role="status"
                        className="dark:bg-card rounded-lg border bg-white p-4"
                    >
                        Carga guardada: {bulkSummary.participants_created}{' '}
                        nuevas convocatorias, {bulkSummary.participants_omitted}{' '}
                        participantes reutilizados,{' '}
                        {bulkSummary.entries_created} inscripciones nuevas y{' '}
                        {bulkSummary.entries_omitted} inscripciones existentes.
                    </p>
                )}
                {enrolling && (
                    <BulkEnrollment
                        requestKey={bulkRequestKey}
                        competition={c.id}
                        categories={categories}
                        teams={teams}
                        onClose={() => setEnrolling(false)}
                    />
                )}
                <Tabs defaultValue="general">
                    <TabsList className="w-full flex-wrap justify-start gap-1 group-data-horizontal/tabs:h-auto [&_[data-slot=tabs-trigger]]:h-8">
                        <TabsTrigger value="general">
                            Información general
                        </TabsTrigger>
                        <TabsTrigger value="participants">
                            Convocatoria
                        </TabsTrigger>
                        <TabsTrigger value="results">
                            Pruebas y resultados
                        </TabsTrigger>
                        {canViewExpenses && (
                            <TabsTrigger value="expenses">Gastos</TabsTrigger>
                        )}
                        {canViewDocuments && (
                            <TabsTrigger value="documents">
                                Documentos
                            </TabsTrigger>
                        )}
                    </TabsList>
                    <TabsContent value="general" className="space-y-6">
                        <RecordSection
                            className="dark:bg-card bg-white"
                            title="Planificación y seguimiento"
                        >
                            <dl className="grid gap-4 sm:grid-cols-2">
                                {[
                                    ['Sede', c.venue],
                                    ['Lugar', c.location],
                                    ['Organizador', c.organizer],
                                    [
                                        'Categorías',
                                        c.categories
                                            .map((category) => category.name)
                                            .join(' · ') || null,
                                    ],
                                    [
                                        'Categorías informadas en la fuente',
                                        c.category_notes,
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
                                    ['Motivo del cambio', c.change_reason],
                                    ['Asistencia registrada', c.attendance],
                                    ['Atletas previstos', c.expected_athletes],
                                    ['Personal previsto', c.expected_staff],
                                    ['Resultados declarados', c.results],
                                ].map(([label, value]) => (
                                    <div key={String(label)}>
                                        <dt className="text-muted-foreground text-sm">
                                            {label}
                                        </dt>
                                        <dd className="mt-1 break-words whitespace-pre-wrap">
                                            {value ?? 'Sin registrar'}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="text-muted-foreground text-sm">
                                Las cantidades previstas no identifican personas
                                convocadas.
                            </p>
                        </RecordSection>
                        <RecordSection
                            className="dark:bg-card bg-white"
                            title="Historial de cambios"
                        >
                            <ul className="space-y-3">
                                {changes.map((change) => (
                                    <li
                                        key={change.id}
                                        className="border-b pb-2 text-sm"
                                    >
                                        <span>
                                            {new Date(
                                                change.created_at,
                                            ).toLocaleString('es-NI')}{' '}
                                            ·{' '}
                                            {(
                                                {
                                                    'activity-created':
                                                        'Actividad registrada',
                                                    'activity-updated':
                                                        'Actividad modificada',
                                                    'activity-imported':
                                                        'Actividad importada',
                                                    person: 'Personal actualizado',
                                                    participant:
                                                        'Convocatoria actualizada',
                                                    trial: 'Prueba actualizada',
                                                    entry: 'Participación actualizada',
                                                    result: 'Resultado actualizado',
                                                    expense:
                                                        'Gasto actualizado',
                                                    'bulk-participation':
                                                        'Convocatoria e inscripción por lote',
                                                    reconcile:
                                                        'Declaración vinculada',
                                                } as Record<string, string>
                                            )[change.action] ?? change.action}
                                            {' · '}
                                            {change.author ?? 'Carga inicial'}
                                        </span>
                                        {change.reason && (
                                            <p className="mt-1">
                                                {change.reason}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </RecordSection>
                    </TabsContent>
                    <TabsContent value="participants" className="space-y-6">
                        <Convocation
                            competition={c.id}
                            categories={categories}
                            linkedUsers={linkedUsers}
                            counts={participantCounts}
                            canUpdate={canUpdate}
                            openEnrollment={() => setEnrolling(true)}
                        />
                    </TabsContent>
                    <TabsContent value="results" className="space-y-6">
                        <TrialBrowser
                            competition={c.id}
                            categories={categories}
                            modalities={modalities}
                            teams={teams}
                            canUpdate={canUpdate}
                            openEnrollment={() => setEnrolling(true)}
                        />
                    </TabsContent>
                    {canViewExpenses && (
                        <TabsContent value="expenses" className="space-y-6">
                            <RecordSection
                                className="dark:bg-card bg-white"
                                title="Gastos por concepto"
                                description="Los totales se presentan por naturaleza y moneda. Las asignaciones IND y los importes legados se consultan por separado."
                            >
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {Object.entries(expenseTotals).map(
                                        ([key, amount]) => (
                                            <div
                                                key={key}
                                                className="rounded-lg border p-3"
                                            >
                                                <span className="text-muted-foreground text-sm">
                                                    {key.startsWith('executed')
                                                        ? 'Ejecutado'
                                                        : 'Presupuestado'}{' '}
                                                    ·{' '}
                                                    {key.endsWith('NIO')
                                                        ? 'NIO'
                                                        : 'USD'}
                                                </span>
                                                <p className="font-semibold">
                                                    {amount}
                                                </p>
                                            </div>
                                        ),
                                    )}
                                </div>
                                {expenses.map((expense) => (
                                    <div
                                        key={expense.id}
                                        className="space-y-3 border-b pb-4"
                                    >
                                        <p>
                                            <strong>{expense.concept}</strong> ·{' '}
                                            {expense.amount} {expense.currency}{' '}
                                            ·{' '}
                                            {expense.kind === 'executed'
                                                ? 'Ejecutado'
                                                : 'Presupuestado'}
                                        </p>
                                        {expense.notes && (
                                            <p className="text-muted-foreground text-sm">
                                                {expense.notes}
                                            </p>
                                        )}
                                        {canManageExpenses && (
                                            <Editor
                                                title={`Corregir gasto: ${expense.concept}`}
                                            >
                                                <ExpenseForm
                                                    competition={c.id}
                                                    expense={expense}
                                                />
                                            </Editor>
                                        )}
                                    </div>
                                ))}
                                {!expenses.length && (
                                    <p className="text-muted-foreground">
                                        No hay conceptos de gasto registrados.
                                    </p>
                                )}
                                {(c.executed_amount != null ||
                                    c.referee_payment != null) && (
                                    <p className="text-muted-foreground">
                                        Importes legados, excluidos de estos
                                        totales: ejecución{' '}
                                        {c.executed_amount ?? 'Sin registrar'};
                                        árbitros{' '}
                                        {c.referee_payment ?? 'Sin registrar'}.
                                    </p>
                                )}
                            </RecordSection>
                            {canManageExpenses && (
                                <Editor title="Registrar gasto">
                                    <ExpenseForm competition={c.id} />
                                </Editor>
                            )}
                        </TabsContent>
                    )}
                    {canViewDocuments && (
                        <TabsContent value="documents">
                            <RecordSection
                                className="dark:bg-card bg-white"
                                title="Documentación"
                            >
                                {documents.length ? (
                                    documents.map((d) => (
                                        <a
                                            key={d.id}
                                            href={d.url}
                                            className="text-primary block break-words underline underline-offset-4"
                                        >
                                            {documentTypes[d.type]}: {d.name}
                                        </a>
                                    ))
                                ) : (
                                    <p className="text-muted-foreground">
                                        No hay archivos registrados.
                                    </p>
                                )}
                            </RecordSection>
                        </TabsContent>
                    )}
                </Tabs>
            </div>
        </AppLayout>
    );
}
