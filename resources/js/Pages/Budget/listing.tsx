import type { FinancialAnalytics } from '@/components/charts/financial-charts';
import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { FilterActions } from '@/components/ui/filter-actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SummaryCard, SummaryCards } from '@/components/ui/summary-cards';
import { formatAmount, formatCount } from '@/lib/display-number';
import { router, usePage } from '@inertiajs/react';
import { CheckCircle2, CircleAlert, Clock3, Wallet } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

export type BudgetFilters = {
    q: string;
    federation_id: number | null;
    from: string;
    to: string;
    status: string | null;
};
export type ListingProps = {
    analytics: FinancialAnalytics;
    filters: BudgetFilters;
    federations: { id: number; name: string; acronym: string }[];
    defaultPeriod: { from: string; to: string };
    summary: Record<string, { count: number; NIO: string; USD: string }>;
};

export function BudgetSummary({
    summary,
    statuses,
    totalLabel,
}: Pick<ListingProps, 'summary'> & {
    statuses: Record<string, string>;
    totalLabel: string;
}) {
    const icons = [Wallet, Clock3, CheckCircle2, CircleAlert];
    const tones = [
        'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
        'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
        'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
        'bg-red-100 text-red-900 dark:bg-red-200 dark:text-red-950',
    ];
    return (
        <section aria-label="Resumen presupuestario" className="space-y-2">
            <SummaryCards>
                {Object.entries({ total: totalLabel, ...statuses }).map(
                    ([key, label], index) => {
                        const Icon = icons[index];
                        const value = summary[key];
                        return (
                            <SummaryCard
                                key={key}
                                title={label}
                                icon={Icon}
                                tone={tones[index]}
                                count={
                                    <span
                                        aria-label={`${formatCount(value.count)} registros`}
                                    >
                                        {formatCount(value.count)}
                                    </span>
                                }
                                value={`C$ ${formatAmount(value.NIO)}`}
                                secondary={
                                    <p className="font-semibold tabular-nums">
                                        US$ {formatAmount(value.USD)}
                                    </p>
                                }
                            />
                        );
                    },
                )}
            </SummaryCards>
            <p className="text-muted-foreground text-xs">
                Montos por nombre, federación y fechas. El estado filtra solo el
                listado.
            </p>
        </section>
    );
}

export function BudgetFilterForm({
    filters,
    federations,
    defaultPeriod,
    statuses,
    url,
    nameLabel,
    dateLabel,
}: Omit<ListingProps, 'summary' | 'analytics'> & {
    statuses: Record<string, string>;
    url: string;
    nameLabel: string;
    dateLabel: string;
}) {
    const [values, setValues] = useState(filters);
    const [loading, setLoading] = useState(false);
    const { errors } = usePage().props;
    useEffect(() => setValues(filters), [filters]);
    const visit = (next: BudgetFilters) =>
        router.get(url, next, {
            preserveState: true,
            preserveScroll: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    const apply = (event: FormEvent) => {
        event.preventDefault();
        visit({ ...values, q: values.q.trim() });
    };
    return (
        <Card className="dark:bg-card bg-white shadow-none">
            <CardContent>
                <form
                    noValidate
                    onSubmit={apply}
                    aria-busy={loading}
                    className={`grid items-start gap-4 sm:grid-cols-2 ${federations.length > 1 ? 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]' : 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)_auto]'}`}
                >
                    <div className="min-w-0 space-y-2">
                        <Label htmlFor="budget-name">{nameLabel}</Label>
                        <Input
                            id="budget-name"
                            value={values.q}
                            onChange={(e) =>
                                setValues({ ...values, q: e.target.value })
                            }
                            placeholder="Buscar por nombre"
                            maxLength={255}
                            disabled={loading}
                            aria-invalid={Boolean(errors.q)}
                            aria-describedby={
                                errors.q ? 'budget-name-error' : undefined
                            }
                        />
                        <InputError id="budget-name-error" message={errors.q} />
                    </div>
                    <div className="min-w-0 sm:col-span-2 xl:col-span-1">
                        <DateRangePicker
                            id="budget-period"
                            label={dateLabel}
                            compact
                            value={{ from: values.from, to: values.to }}
                            onChange={(period) =>
                                setValues({ ...values, ...period })
                            }
                            disabled={loading}
                            errors={{ from: errors.from, to: errors.to }}
                        />
                    </div>
                    {federations.length > 1 && (
                        <div className="min-w-0 space-y-2">
                            <Label htmlFor="budget-federation">
                                Federación
                            </Label>
                            <Select
                                value={
                                    values.federation_id
                                        ? String(values.federation_id)
                                        : 'all'
                                }
                                onValueChange={(value) =>
                                    setValues({
                                        ...values,
                                        federation_id:
                                            value === 'all'
                                                ? null
                                                : Number(value),
                                    })
                                }
                                disabled={loading}
                            >
                                <SelectTrigger
                                    id="budget-federation"
                                    className="w-full"
                                    aria-invalid={Boolean(errors.federation_id)}
                                    aria-describedby={
                                        errors.federation_id
                                            ? 'budget-federation-error'
                                            : undefined
                                    }
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        Todas las federaciones
                                    </SelectItem>
                                    {federations.map((f) => (
                                        <SelectItem
                                            key={f.id}
                                            value={String(f.id)}
                                        >
                                            {f.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError
                                id="budget-federation-error"
                                message={errors.federation_id}
                            />
                        </div>
                    )}
                    <div className="space-y-2">
                        <Label htmlFor="budget-status">Estado</Label>
                        <Select
                            value={values.status || 'all'}
                            onValueChange={(value) =>
                                setValues({
                                    ...values,
                                    status: value === 'all' ? null : value,
                                })
                            }
                            disabled={loading}
                        >
                            <SelectTrigger
                                id="budget-status"
                                className="w-full"
                                aria-invalid={Boolean(errors.status)}
                                aria-describedby={
                                    errors.status
                                        ? 'budget-status-error'
                                        : undefined
                                }
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    Todos los estados
                                </SelectItem>
                                {Object.entries(statuses).map(
                                    ([key, label]) => (
                                        <SelectItem key={key} value={key}>
                                            {label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                        <InputError
                            id="budget-status-error"
                            message={errors.status}
                        />
                    </div>
                    <FilterActions>
                        <div className="flex flex-wrap gap-2">
                            <Button disabled={loading}>
                                {loading ? 'Consultando…' : 'Consultar'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                disabled={loading}
                                onClick={() => {
                                    const next = {
                                        ...defaultPeriod,
                                        q: '',
                                        federation_id: null,
                                        status: null,
                                    };
                                    setValues(next);
                                    visit(next);
                                }}
                            >
                                Limpiar
                            </Button>
                        </div>
                    </FilterActions>
                </form>
            </CardContent>
        </Card>
    );
}
