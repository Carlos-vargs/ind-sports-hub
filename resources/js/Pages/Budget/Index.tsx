import FinancialCharts from '@/components/charts/financial-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatAmount } from '@/lib/display-number';
import { financialStatusTone } from '@/lib/financial-status';
import { formatDate } from '@/Pages/Competitions/types';
import routes from '@/routes/budget';
import requests from '@/routes/budget/requests';
import { Head, Link } from '@inertiajs/react';
import { BudgetFilterForm, BudgetSummary, type ListingProps } from './listing';
import { statusLabels, type BudgetAllocation } from './types';

export default function Index({
    allocations,
    canCreate,
    filters,
    pendingRequestsCount = 0,
    summary,
    analytics,
    federations,
    defaultPeriod,
}: {
    allocations: {
        data: BudgetAllocation[];
        current_page: number;
        last_page: number;
        prev_page_url: string | null;
        next_page_url: string | null;
    };
    canCreate: boolean;
    pendingRequestsCount?: number;
} & ListingProps) {
    return (
        <AppLayout title="Asignaciones presupuestarias">
            <Head title="Asignaciones presupuestarias" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h2 className="text-2xl font-semibold tabular-nums">
                            Asignaciones presupuestarias
                        </h2>
                        <p className="text-muted-foreground mt-1">
                            Movimientos del IND y solicitudes recibidas por tu
                            federación.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="outline" asChild>
                            <Link href={requests.index.url()}>
                                Solicitudes de actividades (
                                {pendingRequestsCount})
                            </Link>
                        </Button>
                        {canCreate && (
                            <Button asChild>
                                <Link
                                    href={routes.create.url({
                                        query: {
                                            federation_id:
                                                filters.federation_id ??
                                                undefined,
                                        },
                                    })}
                                >
                                    Nueva asignación
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
                <BudgetSummary
                    summary={summary}
                    statuses={{
                        pending: 'Pendientes',
                        accepted: 'Aceptadas',
                        cancelled: 'Canceladas',
                    }}
                    totalLabel="Total emitido"
                />
                <BudgetFilterForm
                    filters={filters}
                    federations={federations}
                    defaultPeriod={defaultPeriod}
                    statuses={statusLabels}
                    url={routes.index.url()}
                    nameLabel="Concepto o referencia"
                    dateLabel="Fecha de emisión"
                />
                <FinancialCharts
                    analytics={analytics}
                    title="Análisis de asignaciones"
                    filtered
                />
                {allocations.data.length ? (
                    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {allocations.data.map((item) => (
                            <li key={item.id} className="min-w-0">
                                <Card className="h-full shadow-none">
                                    <CardContent className="flex h-full min-w-0 flex-col gap-3">
                                        <div>
                                            <Link
                                                className="text-primary font-semibold break-words underline underline-offset-4"
                                                href={routes.show.url(item.id)}
                                            >
                                                {item.reference}
                                            </Link>
                                            {item.is_simulated && (
                                                <Badge
                                                    variant="outline"
                                                    className="ml-2"
                                                >
                                                    Simulada
                                                </Badge>
                                            )}
                                            <p className="mt-2 font-medium break-words">
                                                {item.concept}
                                            </p>
                                            <p className="text-muted-foreground mt-1 text-sm break-words">
                                                {item.federation.name}
                                            </p>
                                            <p className="text-muted-foreground mt-1 text-sm">
                                                Período {item.period_month}/
                                                {item.period_year} · Emitido{' '}
                                                {formatDate(item.issued_on)}
                                            </p>
                                        </div>
                                        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                                            <p className="text-xl font-semibold tabular-nums">
                                                {item.currency === 'USD'
                                                    ? 'US$'
                                                    : 'C$'}{' '}
                                                {formatAmount(item.amount)}
                                            </p>
                                            <Badge
                                                variant={financialStatusTone(
                                                    item.status,
                                                )}
                                            >
                                                {statusLabels[item.status]}
                                            </Badge>
                                        </div>
                                    </CardContent>
                                </Card>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground rounded-lg border border-dashed p-8 text-center">
                        No hay asignaciones para esta selección.
                    </p>
                )}
                <div className="flex items-center gap-3">
                    {allocations.prev_page_url && (
                        <Button variant="outline" asChild>
                            <Link href={allocations.prev_page_url}>
                                Anterior
                            </Link>
                        </Button>
                    )}
                    <span className="text-sm">
                        Página {allocations.current_page} de{' '}
                        {allocations.last_page}
                    </span>
                    {allocations.next_page_url && (
                        <Button variant="outline" asChild>
                            <Link href={allocations.next_page_url}>
                                Siguiente
                            </Link>
                        </Button>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
