import InputError from '@/Components/InputError';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import { RecordField } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import routes from '@/routes/budget';
import { Head, Link, useForm } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useId, useState } from 'react';
import { months, statusLabels, type BudgetAllocation } from './types';

export default function Show({
    allocation,
    canAccept,
    canCancel,
}: {
    allocation: BudgetAllocation;
    canAccept: boolean;
    canCancel: boolean;
}) {
    const dialogFormId = useId();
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
                <InputError message={errors.state} />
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
                        <h3 className="mt-5 text-xl font-semibold">
                            Asignación presupuestaria para federación deportiva
                        </h3>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                            <span className="font-mono text-sm">
                                {allocation.reference}
                            </span>
                            <Badge variant="secondary">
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
                        Se registra una asignación presupuestaria destinada a{' '}
                        {allocation.federation.acronym}, correspondiente a{' '}
                        {period.toLowerCase()}, por el concepto indicado a
                        continuación.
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
                                    Monto de la asignación del período rendido
                                </dt>
                                <dd>
                                    {allocation.rendered_amount === null
                                        ? 'Sin registrar'
                                        : `${allocation.currency === 'USD' ? 'US$' : 'C$'} ${allocation.rendered_amount}`}
                                </dd>
                            </div>
                            <div className="p-3">
                                <dt className="text-muted-foreground text-sm">
                                    Número de cheque
                                </dt>
                                <dd>
                                    {allocation.check_number ?? 'Sin registrar'}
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
                                {allocation.observations ?? 'Sin observaciones'}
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
                                                {allocation.account_holder}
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
                        <p className="mt-2 text-3xl font-semibold">
                            {allocation.currency === 'USD' ? 'US$' : 'C$'}{' '}
                            {allocation.amount}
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
                                    {name ?? 'Responsable sin registrar'}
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
                            <p className="mt-1">{allocation.creator.name}</p>
                            <p className="text-muted-foreground text-sm">
                                {new Date(allocation.created_at).toLocaleString(
                                    'es-NI',
                                )}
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
                        acreditan mediante su procedimiento correspondiente.
                    </footer>
                </article>
                <section className="bg-card rounded-lg border p-5">
                    <h3 className="font-semibold">Historial del movimiento</h3>
                    <ol className="mt-4 space-y-4">
                        {allocation.events.map((event) => (
                            <li key={event.id} className="border-l-2 pl-4">
                                <p className="font-medium">
                                    {event.from_status
                                        ? `${statusLabels[event.from_status]} → `
                                        : ''}
                                    {statusLabels[event.to_status]}
                                </p>
                                <p className="text-muted-foreground text-sm">
                                    {event.user.name} ·{' '}
                                    {new Date(event.created_at).toLocaleString(
                                        'es-NI',
                                    )}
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
                                        : 'Observación de recepción (opcional)'
                                }
                                type="textarea"
                                maxLength={5000}
                                value={form.data.observations}
                                onChange={(v) =>
                                    form.setData('observations', v)
                                }
                                required={action === 'cancel'}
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
