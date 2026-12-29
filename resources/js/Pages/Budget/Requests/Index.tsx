import FinancialCharts from '@/components/charts/financial-charts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { formatInstantDate } from '@/lib/display-date';
import { formatAmount } from '@/lib/display-number';
import { financialStatusTone } from '@/lib/financial-status';
import { PageData, Pager } from '@/Pages/Competitions/participation-ui';
import budget from '@/routes/budget';
import routes from '@/routes/budget/requests';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { BudgetFilterForm, BudgetSummary, type ListingProps } from '../listing';
import { FundingRequest, requestStatuses } from './types';

export default function Index({
    requests,
    canViewAllocations,
    filters,
    federations,
    defaultPeriod,
    summary,
    analytics,
}: {
    requests: PageData<FundingRequest>;
    canViewAllocations: boolean;
} & ListingProps) {
    return (
        <AppLayout title="Solicitudes de presupuesto">
            <Head title="Solicitudes de presupuesto" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                {canViewAllocations && (
                    <Button variant="ghost" asChild>
                        <Link href={budget.index.url()}>
                            <ArrowLeft className="size-4" aria-hidden="true" />
                            Volver a asignaciones
                        </Link>
                    </Button>
                )}
                <div>
                    <h2 className="text-2xl font-semibold">
                        Solicitudes de actividades
                    </h2>
                    <p className="text-muted-foreground">
                        Revisa los gastos previstos antes de emitir una
                        asignación.
                    </p>
                </div>
                <BudgetSummary
                    summary={summary}
                    statuses={{
                        pending: 'Pendientes',
                        approved: 'Aprobadas',
                        rejected: 'Rechazadas',
                    }}
                    totalLabel="Total solicitado"
                />
                <BudgetFilterForm
                    filters={filters}
                    federations={federations}
                    defaultPeriod={defaultPeriod}
                    statuses={requestStatuses}
                    url={routes.index.url()}
                    nameLabel="Nombre de la actividad"
                    dateLabel="Fecha de solicitud"
                />
                <FinancialCharts
                    analytics={analytics}
                    title="Análisis de solicitudes"
                    dateLabel="solicitud"
                    filtered
                />
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {requests.data.map((item) => (
                        <li key={item.id} className="min-w-0">
                            <Card className="h-full shadow-none">
                                <CardContent className="flex h-full min-w-0 flex-col gap-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-muted-foreground text-sm">
                                            Solicitud #{item.id}
                                        </p>
                                        <Badge
                                            variant={financialStatusTone(
                                                item.status,
                                            )}
                                        >
                                            {requestStatuses[item.status]}
                                        </Badge>
                                    </div>
                                    <h3 className="font-semibold break-words">
                                        <Link
                                            className="text-primary underline underline-offset-4"
                                            href={routes.show.url(item.id)}
                                        >
                                            {item.competition?.title}
                                        </Link>
                                    </h3>
                                    <p className="text-muted-foreground text-sm break-words">
                                        {item.competition?.federation?.name}
                                    </p>
                                    <p className="text-muted-foreground text-sm">
                                        Solicitada{' '}
                                        {formatInstantDate(item.created_at)}
                                    </p>
                                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                                        <p className="text-xl font-semibold break-words tabular-nums">
                                            {item.currency === 'USD'
                                                ? 'US$'
                                                : 'C$'}{' '}
                                            {formatAmount(item.amount)}
                                        </p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                        >
                                            <Link
                                                href={routes.show.url(item.id)}
                                            >
                                                Ver solicitud
                                            </Link>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </li>
                    ))}
                </ul>
                {!requests.data.length && (
                    <p className="text-muted-foreground rounded-lg border border-dashed p-8 text-center">
                        No hay solicitudes para esta selección.
                    </p>
                )}
                <Pager
                    page={requests}
                    onPage={(page) =>
                        router.get(routes.index.url(), { ...filters, page })
                    }
                />
            </div>
        </AppLayout>
    );
}
