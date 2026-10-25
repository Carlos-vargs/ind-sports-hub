import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { formatAmount } from '@/lib/display-number';
import { financialStatusTone } from '@/lib/financial-status';
import routes from '@/routes/budget';
import requests from '@/routes/budget/requests';
import { Head, Link, router } from '@inertiajs/react';
import { statusLabels, type BudgetAllocation } from './types';

export default function Index({
    allocations,
    canCreate,
    filters,
    pendingRequestsCount = 0,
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
    filters: { status?: string; federation_id?: number };
}) {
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
                                                filters.federation_id,
                                        },
                                    })}
                                >
                                    Nueva asignación
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
                <div className="flex max-w-sm flex-col gap-2">
                    <Label htmlFor="budget-status">Estado del movimiento</Label>
                    <Select
                        value={filters.status || 'all'}
                        onValueChange={(value) =>
                            router.get(routes.index.url(), {
                                ...filters,
                                status: value === 'all' ? undefined : value,
                            })
                        }
                    >
                        <SelectTrigger id="budget-status">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            {Object.entries(statusLabels).map(
                                ([key, label]) => (
                                    <SelectItem value={key} key={key}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>
                </div>
                {allocations.data.length ? (
                    <ul className="space-y-3">
                        {allocations.data.map((item) => (
                            <li
                                key={item.id}
                                className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5"
                            >
                                <div>
                                    <Link
                                        className="font-semibold underline underline-offset-4"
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
                                    <p className="text-muted-foreground mt-1">
                                        {item.federation.name}
                                    </p>
                                    <p className="text-muted-foreground mt-1 text-sm">
                                        Período {item.period_month}/
                                        {item.period_year} · Emitido{' '}
                                        {item.issued_on.slice(0, 10)}
                                    </p>
                                </div>
                                <div className="space-y-2 text-right">
                                    <p className="text-xl font-semibold tabular-nums">
                                        {item.currency === 'USD' ? 'US$' : 'C$'}{' '}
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
