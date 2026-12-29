import InputError from '@/Components/InputError';
import ChoiceField from '@/components/sports/choice-field';
import { Modal, ModalActions } from '@/components/sports/form-modal';
import { RecordField } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatAmount } from '@/lib/display-number';
import { financialStatusTone } from '@/lib/financial-status';
import requests from '@/routes/budget/requests';
import store from '@/routes/competitions/expenses/budget-requests';
import { Link, useForm } from '@inertiajs/react';
import { useId, useState } from 'react';
import { FundingRequest, requestStatuses } from '../Budget/Requests/types';

export type Requestable = { currency: string; amount: string; count: number };
export default function ExpenseBudgetRequests({
    competition,
    requestKey,
    requestable,
    records,
    canManage,
    dirty,
    onSaved,
}: {
    competition: number;
    requestKey: string;
    requestable: Requestable[];
    records: FundingRequest[];
    canManage: boolean;
    dirty: boolean;
    onSaved: () => void;
}) {
    const formId = useId();
    const [open, setOpen] = useState(false);
    const [sent, setSent] = useState(false);
    const form = useForm({
        request_key: requestKey,
        currency: requestable[0]?.currency ?? 'NIO',
        notes: '',
        expected_amount: '',
    });
    const selected = requestable.find(
        (group) => group.currency === form.data.currency,
    );
    return (
        <>
            {canManage && (
                <Button
                    disabled={dirty || !requestable.length}
                    title={
                        dirty
                            ? 'Guarda los cambios antes de solicitar presupuesto.'
                            : !requestable.length
                              ? 'Registra y guarda gastos presupuestados sin financiación para solicitar presupuesto.'
                              : undefined
                    }
                    onClick={() => setOpen(true)}
                >
                    Solicitar presupuesto
                </Button>
            )}
            {sent && (
                <p className="basis-full" role="status">
                    Solicitud enviada al IND.
                </p>
            )}
            {records.length > 0 && (
                <div className="basis-full space-y-3">
                    {records.map((record) => (
                        <div
                            key={record.id}
                            className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm"
                        >
                            <div className="flex flex-wrap items-center gap-2">
                                <span>
                                    Solicitud #{record.id}:{' '}
                                    {formatAmount(record.amount)}{' '}
                                    {record.currency}
                                </span>
                                <Badge
                                    variant={financialStatusTone(record.status)}
                                >
                                    {requestStatuses[record.status]}
                                </Badge>
                                {record.allocation && (
                                    <span>
                                        {record.allocation.reference} ·{' '}
                                        <Badge
                                            variant={financialStatusTone(
                                                record.allocation.status,
                                            )}
                                        >
                                            {record.allocation.status ===
                                            'accepted'
                                                ? 'Aceptada'
                                                : record.allocation.status ===
                                                    'cancelled'
                                                  ? 'Cancelada'
                                                  : 'Pendiente de aceptación'}
                                        </Badge>
                                    </span>
                                )}
                            </div>
                            <Button variant="link" size="sm" asChild>
                                <Link href={requests.show.url(record.id)}>
                                    Ver solicitud
                                </Link>
                            </Button>
                        </div>
                    ))}
                    {records.length >= 10 && (
                        <Button variant="link" asChild>
                            <Link href={requests.index.url()}>
                                Ver todas las solicitudes
                            </Link>
                        </Button>
                    )}
                </div>
            )}
            {open && (
                <Modal
                    title="Solicitar presupuesto al IND"
                    size="compact"
                    description="Se incluirán todos los gastos presupuestados guardados, sin asignación y que no estén incluidos en otra solicitud vigente."
                    onClose={() => {
                        if (!form.processing) setOpen(false);
                    }}
                >
                    <form
                        id={formId}
                        className="space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.transform((data) => ({
                                ...data,
                                expected_amount: selected?.amount ?? '',
                            }));
                            form.post(store.store.url(competition), {
                                preserveScroll: true,
                                onSuccess: () => {
                                    setOpen(false);
                                    setSent(true);
                                    onSaved();
                                },
                            });
                        }}
                    >
                        <ChoiceField
                            label="Moneda de la solicitud"
                            value={form.data.currency}
                            options={requestable.map((group) => ({
                                value: group.currency,
                                label: group.currency,
                            }))}
                            onChange={(value) =>
                                form.setData('currency', value)
                            }
                        />
                        {selected && (
                            <p className="font-semibold">
                                {selected.count} gastos · Total:{' '}
                                {formatAmount(selected.amount)}{' '}
                                {selected.currency}
                            </p>
                        )}
                        <p className="text-muted-foreground text-sm">
                            El IND revisará el detalle. Si lo aprueba, emitirá
                            la asignación para que la federación confirme su
                            recepción. Los gastos previstos no descuentan saldo.
                        </p>
                        <RecordField
                            label="Observaciones"
                            optional
                            type="textarea"
                            value={form.data.notes}
                            onChange={(value) => form.setData('notes', value)}
                        />
                        {Object.values(form.errors).map((error, i) => (
                            <InputError key={i} message={error} />
                        ))}
                        <ModalActions>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={form.processing}
                                onClick={() => setOpen(false)}
                            >
                                Cancelar
                            </Button>
                            <Button
                                form={formId}
                                disabled={form.processing || !selected}
                            >
                                {form.processing
                                    ? 'Enviando…'
                                    : 'Enviar solicitud'}
                            </Button>
                        </ModalActions>
                    </form>
                </Modal>
            )}
        </>
    );
}
