import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatAmount } from '@/lib/display-number';
import { financialStatusTone } from '@/lib/financial-status';
import { PageData, Pager } from '@/Pages/Competitions/participation-ui';
import budget from '@/routes/budget';
import routes from '@/routes/budget/requests';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { FundingRequest, requestStatuses } from './types';

export default function Index({
    requests,
    canViewAllocations,
}: {
    requests: PageData<FundingRequest>;
    canViewAllocations: boolean;
}) {
    return (
        <AppLayout title="Solicitudes de presupuesto">
            <Head title="Solicitudes de presupuesto" />
            <div className="mx-auto w-full max-w-7xl space-y-4">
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
                {requests.data.map((item) => (
                    <article
                        key={item.id}
                        className="bg-card flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                    >
                        <div className="min-w-0 space-y-1">
                            <h3 className="font-medium">
                                {item.competition?.title}
                            </h3>
                            <p className="text-muted-foreground text-sm">
                                {item.competition?.federation?.name} · Solicitud
                                #{item.id}
                            </p>
                            <Badge variant={financialStatusTone(item.status)}>
                                {requestStatuses[item.status]}
                            </Badge>
                        </div>
                        <div className="space-y-2 text-right">
                            <p className="font-semibold">
                                {formatAmount(item.amount)} {item.currency}
                            </p>
                            <Button size="sm" asChild>
                                <Link href={routes.show.url(item.id)}>
                                    Ver solicitud
                                </Link>
                            </Button>
                        </div>
                    </article>
                ))}
                {!requests.data.length && (
                    <p className="text-muted-foreground">
                        No hay solicitudes de presupuesto.
                    </p>
                )}
                <Pager
                    page={requests}
                    onPage={(page) => router.get(routes.index.url(), { page })}
                />
            </div>
        </AppLayout>
    );
}
