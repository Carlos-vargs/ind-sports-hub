import InputError from '@/Components/InputError';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { formatAmount } from '@/lib/display-number';
import { expenseStatus, financialStatusTone } from '@/lib/financial-status';
import routes from '@/routes/budget';
import budgetRequests from '@/routes/budget/requests';
import competitionRoutes from '@/routes/competitions';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    Download,
    FileText,
    History,
    ListTree,
    Printer,
} from 'lucide-react';
import { useId, useState } from 'react';
import { months, statusLabels, type BudgetAllocation } from './types';

export default function Show({
    allocation,
    activeTab,
    expenseFunding,
    canAccept,
    canCancel,
    fundingRequestId,
}: {
    allocation: BudgetAllocation;
    activeTab: 'document' | 'history' | 'breakdown';
    expenseFunding: {
        consumed: string;
        available: string;
        expenses: {
            data: {
                id: number;
                concept: string;
                amount: string;
                currency: string;
                kind: string;
                funding_status: string;
                budget_allocation_id: number | null;
                voided_at: string | null;
                competition: { id: number; title: string };
            }[];
            links: { url: string | null; label: string; active: boolean }[];
        } | null;
        movements: {
            data: {
                id: number;
                kind: string;
                amount: string;
                reason: string;
                created_at: string;
                recorder: { name: string };
                snapshot: { concept?: string };
                expense: {
                    concept: string;
                    competition: { id: number; title: string };
                };
            }[];
            links: { url: string | null; label: string; active: boolean }[];
        } | null;
    };
    canAccept: boolean;
    canCancel: boolean;
    fundingRequestId?: number | null;
}) {
    const dialogFormId = useId();
    const { url } = usePage();
    function selectTab(tab: string) {
        const query = Object.fromEntries(
            new URL(url, window.location.origin).searchParams,
        );
        router.get(
            routes.show.url(allocation.id),
            { ...query, tab },
            { preserveState: true, preserveScroll: true },
        );
    }
    const [action, setAction] = useState<'accept' | 'cancel' | null>(null);
    const form = useForm({ observations: '' });
    const errors = form.errors as Record<string, string>;
    const period = `${months[allocation.period_month - 1]} ${allocation.period_year}`;
    const rendered =
        allocation.rendered_month && allocation.rendered_year
            ? `${months[allocation.rendered_month - 1]} ${allocation.rendered_year}`
            : 'Sin registrar';
    return (
        <AppLayout title={allocation.reference}>
            <Head title={`Asignación ${allocation.reference}`} />
            <div className="mx-auto w-full max-w-5xl space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Button variant="ghost" asChild>
                        <Link href={routes.index.url()}>
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Volver a asignaciones
                        </Link>
                    </Button>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <a href={routes.pdf.url(allocation.id)}>
                                <Download />
                                Descargar PDF
                            </a>
                        </Button>
                        <Button variant="outline" asChild>
                            <a
                                href={routes.print.url(allocation.id)}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Printer />
                                Imprimir
                            </a>
                        </Button>
                        {canAccept && (
                            <Button
                                onClick={() => {
                                    form.clearErrors();
                                    form.reset();
                                    setAction('accept');
                                }}
                            >
                                Aceptar asignación
                            </Button>
                        )}
                        {canCancel && (
                            <Button
                                variant="outline"
                                onClick={() => {
                                    form.clearErrors();
                                    form.reset();
                                    setAction('cancel');
                                }}
                            >
                                Cancelar movimiento
                            </Button>
                        )}
                    </div>
                </div>
                <div className="space-y-1">
                    <h1 className="text-xl font-semibold tabular-nums">
                        {allocation.reference}
                    </h1>
                    <p className="text-muted-foreground">
                        {allocation.federation.name}
                    </p>
                    <Badge variant={financialStatusTone(allocation.status)}>
                        {statusLabels[allocation.status]}
                    </Badge>
                </div>
                {allocation.is_simulated && (
                    <Badge variant="outline">
                        DEMOSTRACIÓN · asignación simulada
                    </Badge>
                )}
                <RecordSection
                    title="Consumo y saldo presupuestario"
                    description="Los importes rendidos se consultan por separado; no se descuentan de nuevo."
                >
                    <div className="grid gap-3 sm:grid-cols-3">
                        <p>
                            Asignado: {formatAmount(allocation.amount)}{' '}
                            {allocation.currency}
                        </p>
                        <p>
                            Consumido: {formatAmount(expenseFunding.consumed)}{' '}
                            {allocation.currency}
                        </p>
                        <p>
                            Disponible: {formatAmount(expenseFunding.available)}{' '}
                            {allocation.currency}
                        </p>
                    </div>
                </RecordSection>
                <InputError message={errors.state} />
                {fundingRequestId && (
                    <Button variant="outline" asChild>
                        <Link href={budgetRequests.show.url(fundingRequestId)}>
                            Ver solicitud de la actividad #{fundingRequestId}
                        </Link>
                    </Button>
                )}
                {allocation.exchange_rate && (
                    <p className="text-muted-foreground text-sm">
                        Tipo de cambio aplicado: 1 USD = C${' '}
                        {allocation.exchange_rate}. Los cargos y el saldo se
                        expresan en {allocation.currency}.
                    </p>
                )}
                <Tabs value={activeTab} onValueChange={selectTab}>
                    <TabsList
                        className={`grid h-auto w-full ${expenseFunding.expenses ? 'grid-cols-3' : 'grid-cols-2'}`}
                    >
                        <TabsTrigger value="document">
                            <FileText />
                            Documento
                        </TabsTrigger>
                        <TabsTrigger value="history">
                            <History />
                            Historial
                        </TabsTrigger>
                        {expenseFunding.expenses && (
                            <TabsTrigger value="breakdown">
                                <ListTree />
                                Desglose
                            </TabsTrigger>
                        )}
                    </TabsList>
                    <TabsContent value="document">
                        <article className="bg-card rounded-lg border p-5 shadow-sm sm:p-10">
                            <header className="border-b pb-6 text-center">
                                <p className="text-3xl font-black tracking-widest">
                                    IND
                                </p>
                                <h2 className="mt-3 text-lg font-bold uppercase">
                                    Instituto Nicaragüense de Deportes
                                </h2>
                                <p className="text-muted-foreground font-medium uppercase">
                                    División Administrativa Financiera
                                </p>
                                <h3 className="mt-5 text-xl font-semibold tabular-nums">
                                    Asignación presupuestaria para federación
                                    deportiva
                                </h3>
                                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                                    <span className="font-mono text-sm">
                                        {allocation.reference}
                                    </span>
                                    <Badge
                                        variant={financialStatusTone(
                                            allocation.status,
                                        )}
                                    >
                                        {statusLabels[allocation.status]}
                                    </Badge>
                                </div>
                            </header>
                            <dl className="my-6 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <dt className="text-muted-foreground text-sm">
                                        Extendida a favor de
                                    </dt>
                                    <dd className="mt-1 font-semibold uppercase">
                                        {allocation.federation.name}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-sm">
                                        Fecha de emisión
                                    </dt>
                                    <dd className="mt-1">
                                        {allocation.issued_on.slice(0, 10)}
                                    </dd>
                                </div>
                            </dl>
                            <p className="mb-6 leading-relaxed">
                                Se registra una asignación presupuestaria
                                destinada a {allocation.federation.acronym},
                                correspondiente a {period.toLowerCase()}, por el
                                concepto indicado a continuación.
                            </p>
                            <div className="grid border sm:grid-cols-2">
                                <dl className="divide-y">
                                    <div className="p-3">
                                        <dt className="text-muted-foreground text-sm">
                                            Mes rendido por la FDN
                                        </dt>
                                        <dd>{rendered}</dd>
                                    </div>
                                    <div className="p-3">
                                        <dt className="text-muted-foreground text-sm">
                                            Monto de la asignación del período
                                            rendido
                                        </dt>
                                        <dd>
                                            {allocation.rendered_amount === null
                                                ? 'Sin registrar'
                                                : `${allocation.currency === 'USD' ? 'US$' : 'C$'} ${formatAmount(allocation.rendered_amount)}`}
                                        </dd>
                                    </div>
                                    <div className="p-3">
                                        <dt className="text-muted-foreground text-sm">
                                            Número de cheque
                                        </dt>
                                        <dd>
                                            {allocation.check_number ??
                                                'Sin registrar'}
                                        </dd>
                                    </div>
                                    <div className="p-3">
                                        <dt className="text-muted-foreground text-sm">
                                            Número de transferencia
                                        </dt>
                                        <dd className="break-words">
                                            {allocation.transfer_number ??
                                                'Sin registrar'}
                                        </dd>
                                    </div>
                                </dl>
                                <div className="border-t p-4 sm:border-t-0 sm:border-l">
                                    <p className="text-muted-foreground text-sm">
                                        Observaciones
                                    </p>
                                    <p className="mt-2 break-words whitespace-pre-wrap">
                                        {allocation.observations ??
                                            'Sin observaciones'}
                                    </p>
                                    <dl className="mt-4 space-y-2">
                                        <div>
                                            <dt className="text-muted-foreground text-sm">
                                                Banco
                                            </dt>
                                            <dd>
                                                {allocation.bank_name ??
                                                    'Sin registrar'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-muted-foreground text-sm">
                                                Cuenta destino
                                            </dt>
                                            <dd className="break-words">
                                                {allocation.destination_account ??
                                                    'Sin registrar'}
                                                {allocation.account_holder && (
                                                    <p className="text-muted-foreground mt-1 text-sm">
                                                        Titular:{' '}
                                                        {
                                                            allocation.account_holder
                                                        }
                                                    </p>
                                                )}
                                            </dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                            <div className="border-x border-b p-4">
                                <p className="text-muted-foreground text-sm">
                                    Concepto
                                </p>
                                <p className="mt-2 whitespace-pre-wrap">
                                    {allocation.concept}
                                </p>
                            </div>
                            <div className="bg-muted/30 border-x border-b p-5">
                                <p className="text-muted-foreground text-sm">
                                    Nueva asignación de fondos · {period}
                                </p>
                                <p className="mt-2 text-3xl font-semibold tabular-nums">
                                    {allocation.currency === 'USD'
                                        ? 'US$'
                                        : 'C$'}{' '}
                                    {formatAmount(allocation.amount)}
                                </p>
                            </div>
                            <div className="grid border-x border-b sm:grid-cols-3">
                                {[
                                    [
                                        'División Administrativa Financiera',
                                        allocation.daf_responsible,
                                    ],
                                    [
                                        'División de Planificación',
                                        allocation.planning_responsible,
                                    ],
                                    [
                                        'Coordinación de Seguimiento a Federaciones Deportivas Nacionales',
                                        allocation.federation_followup_responsible,
                                    ],
                                ].map(([title, name]) => (
                                    <div
                                        className="border-b p-4 text-center last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0"
                                        key={title}
                                    >
                                        <p className="min-h-12 text-sm font-medium">
                                            {title}
                                        </p>
                                        <p className="mt-5 break-words">
                                            {name ??
                                                'Responsable sin registrar'}
                                        </p>
                                        <p className="text-muted-foreground mt-5 text-xs">
                                            Responsable informado
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-8 grid gap-6 sm:grid-cols-2">
                                <div>
                                    <p className="text-muted-foreground text-sm">
                                        Analista contable FDN
                                    </p>
                                    <p className="mt-1">
                                        {allocation.accounting_analyst ??
                                            'Sin registrar'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground text-sm">
                                        Movimiento creado por
                                    </p>
                                    <p className="mt-1">
                                        {allocation.creator.name}
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                        {new Date(
                                            allocation.created_at,
                                        ).toLocaleString('es-NI')}
                                    </p>
                                </div>
                            </div>
                            {allocation.accepted_at && (
                                <div className="mt-6 rounded-md border p-4">
                                    <p className="font-medium">
                                        Recepción registrada por{' '}
                                        {allocation.recipient?.name}
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                        {new Date(
                                            allocation.accepted_at,
                                        ).toLocaleString('es-NI')}
                                    </p>
                                </div>
                            )}
                            <p className="text-muted-foreground mt-8 text-xs">
                                Original: FDN · Copia: División Administrativa
                                Financiera
                            </p>
                            <footer className="text-muted-foreground mt-8 border-t pt-4 text-xs">
                                Registro digital de asignación y recepción. Las
                                autorizaciones institucionales y la solvencia se
                                acreditan mediante su procedimiento
                                correspondiente.
                            </footer>
                        </article>
                    </TabsContent>
                    <TabsContent value="history" className="space-y-6">
                        <section className="bg-card rounded-lg border p-5">
                            <h3 className="font-semibold">
                                Historial del movimiento
                            </h3>
                            <ol className="mt-4 space-y-4">
                                {allocation.events.map((event) => (
                                    <li
                                        key={event.id}
                                        className="border-l-2 pl-4"
                                    >
                                        <div className="flex flex-wrap items-center gap-2">
                                            {event.from_status && (
                                                <>
                                                    <Badge
                                                        variant={financialStatusTone(
                                                            event.from_status,
                                                        )}
                                                    >
                                                        {
                                                            statusLabels[
                                                                event
                                                                    .from_status
                                                            ]
                                                        }
                                                    </Badge>
                                                    <span aria-label="cambió a">
                                                        →
                                                    </span>
                                                </>
                                            )}
                                            <Badge
                                                variant={financialStatusTone(
                                                    event.to_status,
                                                )}
                                            >
                                                {statusLabels[event.to_status]}
                                            </Badge>
                                        </div>
                                        <p className="text-muted-foreground text-sm">
                                            {event.user.name} ·{' '}
                                            {new Date(
                                                event.created_at,
                                            ).toLocaleString('es-NI')}
                                        </p>
                                        {event.observations && (
                                            <p className="mt-2 break-words whitespace-pre-wrap">
                                                {event.observations}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        </section>
                        <RecordSection
                            title="Cargos y reversiones"
                            description="Los movimientos anteriores conservan los valores registrados en cada operación."
                        >
                            {expenseFunding.movements && (
                                <div className="space-y-3">
                                    {expenseFunding.movements.data.map((m) => (
                                        <div
                                            key={m.id}
                                            className="space-y-1 border-t pt-3 text-sm"
                                        >
                                            <p className="font-medium">
                                                {m.kind === 'charge'
                                                    ? 'Cargo'
                                                    : 'Reversión'}{' '}
                                                · {formatAmount(m.amount)}{' '}
                                                {allocation.currency} ·{' '}
                                                {(
                                                    m as typeof m & {
                                                        snapshot?: {
                                                            concept?: string;
                                                        };
                                                    }
                                                ).snapshot?.concept ??
                                                    m.expense.concept}
                                            </p>
                                            <Link
                                                className="underline"
                                                href={competitionRoutes.show.url(
                                                    m.expense.competition.id,
                                                )}
                                            >
                                                {m.expense.competition.title}
                                            </Link>
                                            <p className="text-muted-foreground">
                                                {m.reason} · {m.recorder.name} ·{' '}
                                                {new Date(
                                                    m.created_at,
                                                ).toLocaleString('es-NI')}
                                            </p>
                                        </div>
                                    ))}
                                    <div className="flex flex-wrap gap-2">
                                        {expenseFunding.movements.links
                                            .filter((l) => l.url)
                                            .map((l, i) => (
                                                <Button
                                                    key={i}
                                                    size="sm"
                                                    variant={
                                                        l.active
                                                            ? 'default'
                                                            : 'outline'
                                                    }
                                                    asChild
                                                >
                                                    <Link
                                                        href={l.url!}
                                                        preserveScroll
                                                    >
                                                        {l.label
                                                            .replace(
                                                                /&laquo;|&raquo;/g,
                                                                '',
                                                            )
                                                            .replace(
                                                                'Previous',
                                                                'Anterior',
                                                            )
                                                            .replace(
                                                                'Next',
                                                                'Siguiente',
                                                            )}
                                                    </Link>
                                                </Button>
                                            ))}
                                    </div>
                                </div>
                            )}
                            {expenseFunding.movements &&
                                !expenseFunding.movements.data.length && (
                                    <p className="text-muted-foreground">
                                        No hay movimientos financieros.
                                    </p>
                                )}
                            {!expenseFunding.movements && (
                                <p className="text-muted-foreground">
                                    No tienes permiso para consultar los
                                    movimientos financieros.
                                </p>
                            )}
                        </RecordSection>
                    </TabsContent>
                    {expenseFunding.expenses && (
                        <TabsContent value="breakdown">
                            <RecordSection
                                title="Desglose de gastos"
                                description="Los pendientes, presupuestados y anulados no consumen saldo. Las reversiones se consultan en Historial."
                            >
                                {expenseFunding.expenses.data.map((expense) => (
                                    <div
                                        key={expense.id}
                                        className="grid gap-2 rounded-lg border p-3 sm:grid-cols-[2fr_1fr_1fr]"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {expense.concept}
                                            </p>
                                            <Link
                                                className="text-muted-foreground underline"
                                                href={competitionRoutes.show.url(
                                                    expense.competition.id,
                                                )}
                                            >
                                                {expense.competition.title}
                                            </Link>
                                        </div>
                                        <p>
                                            {formatAmount(expense.amount)}{' '}
                                            {expense.currency}
                                        </p>
                                        <div className="space-y-1">
                                            <Badge
                                                variant={
                                                    expenseStatus(expense)
                                                        .variant
                                                }
                                            >
                                                {expenseStatus(expense).label}
                                            </Badge>
                                        </div>
                                    </div>
                                ))}
                                {!expenseFunding.expenses.data.length && (
                                    <p className="text-muted-foreground">
                                        No hay gastos relacionados con esta
                                        asignación.
                                    </p>
                                )}
                                <div className="flex flex-wrap gap-2">
                                    {expenseFunding.expenses.links
                                        .filter((link) => link.url)
                                        .map((link, index) => (
                                            <Button
                                                key={index}
                                                size="sm"
                                                variant={
                                                    link.active
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                                asChild
                                            >
                                                <Link
                                                    href={link.url!}
                                                    preserveScroll
                                                >
                                                    {link.label
                                                        .replace(
                                                            /&laquo;|&raquo;/g,
                                                            '',
                                                        )
                                                        .replace(
                                                            'Previous',
                                                            'Anterior',
                                                        )
                                                        .replace(
                                                            'Next',
                                                            'Siguiente',
                                                        )}
                                                </Link>
                                            </Button>
                                        ))}
                                </div>
                            </RecordSection>
                        </TabsContent>
                    )}
                </Tabs>
                {action !== null && (
                    <Modal
                        title={
                            action === 'accept'
                                ? 'Aceptar asignación'
                                : 'Cancelar movimiento'
                        }
                        description={
                            action === 'accept'
                                ? `Se registrará tu recepción de ${allocation.reference} por ${allocation.currency === 'USD' ? 'US$' : 'C$'} ${allocation.amount}.`
                                : 'La cancelación quedará en el historial y excluirá el monto del presupuesto aceptado.'
                        }
                        onClose={() => {
                            if (!form.processing) setAction(null);
                        }}
                    >
                        <form
                            id={dialogFormId}
                            noValidate
                            className="space-y-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                const endpoint =
                                    action === 'accept'
                                        ? routes.accept
                                        : routes.cancel;
                                form.post(endpoint.url(allocation.id), {
                                    preserveScroll: true,
                                    onSuccess: () => setAction(null),
                                });
                            }}
                        >
                            <RecordField
                                label={
                                    action === 'cancel'
                                        ? 'Motivo de cancelación'
                                        : 'Observación de recepción'
                                }
                                type="textarea"
                                maxLength={5000}
                                value={form.data.observations}
                                onChange={(v) =>
                                    form.setData('observations', v)
                                }
                                required={action === 'cancel'}
                                optional={action === 'accept'}
                                disabled={form.processing}
                                error={form.errors.observations}
                            />
                            <InputError message={errors.state} />
                            <ModalActions>
                                <Button
                                    form={dialogFormId}
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing
                                        ? 'Guardando…'
                                        : action === 'accept'
                                          ? 'Confirmar aceptación'
                                          : 'Confirmar cancelación'}
                                </Button>
                            </ModalActions>
                        </form>
                    </Modal>
                )}
            </div>
        </AppLayout>
    );
}
