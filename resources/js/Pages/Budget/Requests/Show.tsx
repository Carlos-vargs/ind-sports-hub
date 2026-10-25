import InputError from '@/Components/InputError';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatAmount } from '@/lib/display-number';
import { financialStatusTone } from '@/lib/financial-status';
import budget from '@/routes/budget';
import routes from '@/routes/budget/requests';
import competitions from '@/routes/competitions';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { FundingRequest, requestStatuses } from './types';

export default function Show({
    budgetRequest: item,
    canReview,
    canViewAllocation,
    canViewActivity,
}: {
    budgetRequest: FundingRequest;
    canReview: boolean;
    canViewAllocation: boolean;
    canViewActivity: boolean;
}) {
    const [rejecting, setRejecting] = useState(false);
    const form = useForm({ review_notes: '' });
    return (
        <AppLayout title={`Solicitud #${item.id}`}>
            <Head title={`Solicitud de presupuesto #${item.id}`} />
            <div className="mx-auto w-full max-w-7xl space-y-4">
                <Button variant="ghost" asChild>
                    <Link href={routes.index.url()}>
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Volver a solicitudes
                    </Link>
                </Button>
                <div className="space-y-2">
                    <h2 className="text-2xl font-semibold">
                        {item.competition?.title}
                    </h2>
                    <p className="text-muted-foreground">
                        {item.competition?.federation?.name} · Solicitud #
                        {item.id} · {item.requester?.name}
                    </p>
                    <Badge variant={financialStatusTone(item.status)}>
                        {requestStatuses[item.status]}
                    </Badge>
                </div>
                <RecordSection
                    title={`Presupuesto solicitado: ${formatAmount(item.amount)} ${item.currency}`}
                    description="Detalle guardado al enviar la solicitud. Las correcciones posteriores de los gastos no cambian este documento."
                >
                    <div className="divide-y">
                        {item.expenses?.map((expense) => (
                            <div
                                key={expense.id}
                                className="flex flex-wrap justify-between gap-2 py-3"
                            >
                                <div>
                                    <p className="font-medium">
                                        {expense.concept}
                                    </p>
                                    {expense.notes && (
                                        <p className="text-muted-foreground text-sm whitespace-pre-wrap">
                                            {expense.notes}
                                        </p>
                                    )}
                                </div>
                                <p className="tabular-nums">
                                    {formatAmount(expense.amount)}{' '}
                                    {expense.currency}
                                </p>
                            </div>
                        ))}
                    </div>
                    {item.notes && (
                        <p className="whitespace-pre-wrap">{item.notes}</p>
                    )}
                </RecordSection>
                {item.review_notes && (
                    <p className="bg-muted rounded-lg p-4">
                        Motivo de rechazo: {item.review_notes}
                    </p>
                )}
                {item.allocation && (
                    <div className="bg-card space-y-2 rounded-lg border p-4">
                        <p>Asignación generada: {item.allocation.reference}</p>
                        <Badge
                            variant={financialStatusTone(
                                item.allocation.status,
                            )}
                        >
                            {item.allocation.status === 'pending'
                                ? 'Pendiente de aceptación por la federación.'
                                : item.allocation.status === 'accepted'
                                  ? 'Aceptada por la federación.'
                                  : 'Asignación cancelada.'}
                        </Badge>
                        {canViewAllocation && (
                            <Button asChild>
                                <Link
                                    href={budget.show.url(item.allocation.id)}
                                >
                                    Ver asignación
                                </Link>
                            </Button>
                        )}
                    </div>
                )}
                {canViewActivity && (
                    <Button variant="outline" asChild>
                        <Link
                            href={competitions.show.url(item.competition_id, {
                                query: { tab: 'expenses' },
                            })}
                        >
                            Ver gastos de la actividad
                        </Link>
                    </Button>
                )}
                {canReview && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap gap-2">
                            <Button asChild>
                                <Link
                                    href={budget.create.url({
                                        query: { funding_request_id: item.id },
                                    })}
                                >
                                    Aprobar y generar asignación
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setRejecting(!rejecting)}
                            >
                                Rechazar solicitud
                            </Button>
                        </div>
                        <InputError
                            message={
                                (form.errors as Record<string, string>)
                                    .funding_request_id
                            }
                        />
                        {rejecting && (
                            <form
                                className="space-y-3 rounded-lg border p-4"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post(routes.reject.url(item.id), {
                                        preserveScroll: true,
                                    });
                                }}
                            >
                                <RecordField
                                    label="Motivo del rechazo"
                                    type="textarea"
                                    required
                                    value={form.data.review_notes}
                                    onChange={(value) =>
                                        form.setData('review_notes', value)
                                    }
                                    error={form.errors.review_notes}
                                />
                                <Button
                                    variant="destructive"
                                    disabled={form.processing}
                                >
                                    Confirmar rechazo
                                </Button>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
