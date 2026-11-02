import { SportsCategory } from '@/components/sports/category-select';
import { RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import routes from '@/routes/competitions';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { useCallback, useRef, useState } from 'react';
import BulkEnrollment from './BulkEnrollment';
import Convocation from './Convocation';
import Documents, { type ActivityDocument } from './Documents';
import ExpenseEditor from './ExpenseEditor';
import { ActivityPanel, ActivitySkeleton } from './panel-loading';
import TrialBrowser from './TrialBrowser';
import {
    CompetitionRecord,
    NamedOption,
    activityStatusTone,
    formatDate,
} from './types';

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
    activeTab,
    types,
    statuses,
    kinds,
    documents,
    canUpdate,
    canViewDocuments,
    categories,
    modalities,
    teams,
    linkedUsers,
    expenseSummary,
    canViewExpenses,
    canManageExpenses,
    changes,
    participantCounts,
    bulkSummary,
    bulkRequestKey,
}: {
    competition: CompetitionRecord;
    activeTab: string;
    types: Record<string, string>;
    statuses: Record<string, string>;
    kinds: Record<string, string>;
    documents: ActivityDocument[];
    canUpdate: boolean;
    canViewDocuments: boolean;
    categories: SportsCategory[];
    modalities: NamedOption[];
    teams: NamedOption[];
    linkedUsers: NamedOption[];
    expenseSummary?: {
        created: number;
        updated: number;
        voided: number;
        pending: number;
        warnings: { row: number; expense_id: number; message: string }[];
    } | null;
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
    const { url } = usePage();
    const [pendingTab, setPendingTab] = useState<string | null>(null);
    const [reservedHeight, setReservedHeight] = useState<number>();
    const panel = useRef<HTMLDivElement>(null);
    const visit = useRef(0);
    const releaseHeight = useCallback(() => setReservedHeight(undefined), []);
    const selectTab = (tab: string) => {
        const query = Object.fromEntries(
            new URL(url, window.location.origin).searchParams,
        );
        let request = 0;
        router.get(
            routes.show.url(c.id),
            { ...query, tab },
            {
                preserveState: true,
                preserveScroll: true,
                onStart: () => {
                    request = ++visit.current;
                    setReservedHeight(
                        panel.current?.getBoundingClientRect().height,
                    );
                    setPendingTab(tab);
                },
                onCancel: () => {
                    if (request === visit.current) setReservedHeight(undefined);
                },
                onFinish: () => {
                    if (request === visit.current) setPendingTab(null);
                },
            },
        );
    };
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
                        <Badge variant={activityStatusTone(c.status)}>
                            {statuses[c.status]}
                        </Badge>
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
                <Tabs value={activeTab} onValueChange={selectTab}>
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
                    <div ref={panel} style={{ minHeight: reservedHeight }}>
                        {pendingTab && (
                            <div aria-busy="true">
                                <p role="status" className="sr-only">
                                    Cargando sección…
                                </p>
                                <ActivitySkeleton name={pendingTab} loading>
                                    {null}
                                </ActivitySkeleton>
                            </div>
                        )}
                        <div hidden={!!pendingTab}>
                            <TabsContent value="general" className="space-y-6">
                                <ActivityPanel
                                    name="general"
                                    onReady={
                                        activeTab === 'general' && !pendingTab
                                            ? releaseHeight
                                            : undefined
                                    }
                                >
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
                                                        .map(
                                                            (category) =>
                                                                category.name,
                                                        )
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
                                                [
                                                    'Motivo del cambio',
                                                    c.change_reason,
                                                ],
                                                [
                                                    'Asistencia registrada',
                                                    c.attendance,
                                                ],
                                                [
                                                    'Atletas previstos',
                                                    c.expected_athletes,
                                                ],
                                                [
                                                    'Personal previsto',
                                                    c.expected_staff,
                                                ],
                                                [
                                                    'Resultados declarados',
                                                    c.results,
                                                ],
                                            ].map(([label, value]) => (
                                                <div key={String(label)}>
                                                    <dt className="text-muted-foreground text-sm">
                                                        {label}
                                                    </dt>
                                                    <dd className="mt-1 break-words whitespace-pre-wrap">
                                                        {value == null
                                                            ? 'Sin registrar'
                                                            : typeof value ===
                                                                'number'
                                                              ? formatCount(
                                                                    value,
                                                                )
                                                              : value}
                                                    </dd>
                                                </div>
                                            ))}
                                        </dl>
                                        <p className="text-muted-foreground text-sm">
                                            Las cantidades previstas no
                                            identifican personas convocadas.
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
                                                        ).toLocaleString(
                                                            'es-NI',
                                                        )}{' '}
                                                        ·{' '}
                                                        {(
                                                            {
                                                                'document-uploaded':
                                                                    'Documento adjuntado',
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
                                                                'trial-worksheet':
                                                                    'Resultados de la prueba actualizados',
                                                                'participant-worksheet':
                                                                    'Hoja de resultados actualizada',
                                                                expense:
                                                                    'Gasto actualizado',
                                                                'bulk-participation':
                                                                    'Convocatoria e inscripción por lote',
                                                                'budget-requested':
                                                                    'Presupuesto solicitado al IND',
                                                                'budget-request-approved':
                                                                    'Solicitud presupuestaria aprobada',
                                                                'budget-request-rejected':
                                                                    'Solicitud presupuestaria rechazada',
                                                                'budget-request-allocation-accepted':
                                                                    'Presupuesto recibido',
                                                                'budget-request-allocation-cancelled':
                                                                    'Asignación de la actividad cancelada',
                                                                'participant-trials':
                                                                    'Pruebas del atleta actualizadas',
                                                                'history-link-retired':
                                                                    'Duplicado histórico de demostración retirado',
                                                                reconcile:
                                                                    'Declaración vinculada',
                                                            } as Record<
                                                                string,
                                                                string
                                                            >
                                                        )[change.action] ??
                                                            change.action}
                                                        {' · '}
                                                        {change.author ??
                                                            'Carga inicial'}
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
                                </ActivityPanel>
                            </TabsContent>
                            <TabsContent
                                value="participants"
                                className="space-y-6"
                            >
                                <ActivityPanel
                                    name="participants"
                                    asynchronous
                                    onReady={
                                        activeTab === 'participants' &&
                                        !pendingTab
                                            ? releaseHeight
                                            : undefined
                                    }
                                >
                                    <Convocation
                                        competition={c.id}
                                        categories={categories}
                                        linkedUsers={linkedUsers}
                                        counts={participantCounts}
                                        canUpdate={canUpdate}
                                        openEnrollment={() =>
                                            setEnrolling(true)
                                        }
                                        openResults={() => selectTab('results')}
                                    />
                                </ActivityPanel>
                            </TabsContent>
                            <TabsContent value="results" className="space-y-6">
                                <ActivityPanel
                                    name="results"
                                    asynchronous
                                    onReady={
                                        activeTab === 'results' && !pendingTab
                                            ? releaseHeight
                                            : undefined
                                    }
                                >
                                    <TrialBrowser
                                        competition={c.id}
                                        categories={categories}
                                        modalities={modalities}
                                        teams={teams}
                                        canUpdate={canUpdate}
                                        openEnrollment={() =>
                                            setEnrolling(true)
                                        }
                                    />
                                </ActivityPanel>
                            </TabsContent>
                            {canViewExpenses && (
                                <TabsContent
                                    value="expenses"
                                    forceMount
                                    className="space-y-6 data-[state=inactive]:hidden"
                                >
                                    <ActivityPanel
                                        name="expenses"
                                        asynchronous
                                        onReady={
                                            activeTab === 'expenses' &&
                                            !pendingTab
                                                ? releaseHeight
                                                : undefined
                                        }
                                    >
                                        <ExpenseEditor
                                            competition={c.id}
                                            canManage={canManageExpenses}
                                            initialSummary={expenseSummary}
                                        />
                                        <RecordSection
                                            title="Importes legados"
                                            description="Excluidos de los gastos estructurados y del saldo presupuestario."
                                        >
                                            {(c.executed_amount != null ||
                                                c.referee_payment != null) && (
                                                <p className="text-muted-foreground">
                                                    Importes legados, excluidos
                                                    de estos totales: ejecución{' '}
                                                    {c.executed_amount ??
                                                        'Sin registrar'}
                                                    ; árbitros{' '}
                                                    {c.referee_payment ??
                                                        'Sin registrar'}
                                                    .
                                                </p>
                                            )}
                                        </RecordSection>
                                    </ActivityPanel>
                                </TabsContent>
                            )}
                            {canViewDocuments && (
                                <TabsContent value="documents">
                                    <ActivityPanel
                                        name="documents"
                                        onReady={
                                            activeTab === 'documents' &&
                                            !pendingTab
                                                ? releaseHeight
                                                : undefined
                                        }
                                    >
                                        <Documents
                                            competition={c.id}
                                            documents={documents}
                                            canUpdate={canUpdate}
                                        />
                                    </ActivityPanel>
                                </TabsContent>
                            )}
                        </div>
                    </div>
                </Tabs>
            </div>
        </AppLayout>
    );
}
