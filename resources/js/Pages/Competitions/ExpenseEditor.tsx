import InputError from '@/Components/InputError';
import ChoiceField from '@/components/sports/choice-field';
import { RecordField } from '@/components/sports/record-fields';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatAmount } from '@/lib/display-number';
import routes from '@/routes/competitions/expenses';
import { router, useForm } from '@inertiajs/react';
import { Plus, Save, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { usePanelReady } from './panel-loading';
import { LoadState, PageData, Pager, useRemote } from './participation-ui';
import { Expense } from './types';

type Allocation = {
    id: number;
    reference: string;
    currency: string;
    amount: string;
    consumed: string;
    available: string;
    period_year: number;
    period_month: number;
    is_simulated: boolean;
};
type Draft = {
    key: string;
    id: number | null;
    lock_version: number;
    concept: string;
    amount: string;
    currency: string;
    kind: string;
    budget_allocation_id: string;
    notes: string;
    reason: string;
    void: boolean;
    funding_status: string;
    voided_at?: string | null;
    allocation?: Expense['allocation'];
};
type Summary = {
    created: number;
    updated: number;
    voided: number;
    pending: number;
    warnings: { row: number; expense_id: number; message: string }[];
};
type Payload = {
    expenses: PageData<Expense>;
    allocations: Allocation[];
    totals: Record<string, string>;
    fundingTotals: Record<string, string>;
};
const labels: Record<string, string> = {
    linked: 'Vinculado',
    pending: 'Pendiente de vinculación',
    not_applicable: 'Sin consumo de presupuesto',
};
function operationKey(): string {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) =>
        byte.toString(16).padStart(2, '0'),
    ).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
function draftOf(e: Expense): Draft {
    return {
        key: `expense-${e.id}`,
        id: e.id,
        lock_version: e.lock_version ?? 0,
        concept: e.concept,
        amount: e.amount,
        currency: e.currency,
        kind: e.kind,
        budget_allocation_id: e.budget_allocation_id
            ? String(e.budget_allocation_id)
            : '',
        notes: e.notes ?? '',
        reason: '',
        void: false,
        funding_status: e.funding_status ?? 'pending',
        voided_at: e.voided_at,
        allocation: e.allocation,
    };
}
export default function ExpenseEditor({
    competition,
    canManage,
    initialSummary,
}: {
    competition: number;
    canManage: boolean;
    initialSummary?: Summary | null;
}) {
    const [page, setPage] = useState(1);
    const [drafts, setDrafts] = useState<Record<string, Draft>>({});
    const [common, setCommon] = useState('');
    const [summary, setSummary] = useState(initialSummary);
    const key = useRef(operationKey());
    const saving = useRef(false);
    const [refresh, setRefresh] = useState(0);
    const list = useRemote<Payload>(routes.index.url(competition), {
        page,
        refresh,
    });
    usePanelReady(Boolean(list.data || list.error));
    const form = useForm({ request_key: key.current, rows: [] as Draft[] });
    const dirty = Object.values(drafts);
    const errors = form.errors as Record<string, string>;
    useEffect(() => {
        if (!dirty.length) return;
        const unload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', unload);
        const off = router.on(
            'before',
            () =>
                saving.current ||
                window.confirm(
                    'Hay gastos sin guardar. ¿Deseas salir y perder los cambios?',
                ),
        );
        return () => {
            window.removeEventListener('beforeunload', unload);
            off();
        };
    }, [dirty.length]);
    function change(row: Draft, patch: Partial<Draft>) {
        key.current = operationKey();
        setDrafts((current) => ({
            ...current,
            [row.key]: { ...row, ...patch },
        }));
    }
    function add() {
        if (dirty.length >= 100) return;
        const row: Draft = {
            key: operationKey(),
            id: null,
            lock_version: 0,
            concept: '',
            amount: '',
            currency: 'NIO',
            kind: 'executed',
            budget_allocation_id: '',
            notes: '',
            reason: '',
            void: false,
            funding_status: 'pending',
        };
        change(row, {});
    }
    const visible = [
        ...(list.data?.expenses.data ?? []).map(
            (e) => drafts[`expense-${e.id}`] ?? draftOf(e),
        ),
        ...dirty.filter((row) => row.id === null),
    ];
    function save() {
        saving.current = true;
        form.transform(() => ({ request_key: key.current, rows: dirty }));
        form.post(routes.batch.url(competition), {
            preserveScroll: true,
            onSuccess: (response) => {
                setSummary(response.props.expenseSummary as Summary);
                setDrafts({});
                key.current = operationKey();
                setRefresh((v) => v + 1);
            },
            onFinish: () => {
                saving.current = false;
            },
        });
    }
    return (
        <section className="space-y-4" aria-label="Gastos por concepto">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">
                        Gastos por concepto
                    </h2>
                    <p className="text-muted-foreground text-sm">
                        Los ejecutados vinculados consumen una asignación. Los
                        pendientes y presupuestados no descuentan fondos.
                    </p>
                </div>
                {canManage && (
                    <div className="flex flex-wrap gap-2">
                        <Button
                            variant="outline"
                            onClick={add}
                            disabled={form.processing || dirty.length >= 100}
                        >
                            <Plus />
                            Añadir gasto
                        </Button>
                        <Button
                            onClick={save}
                            disabled={form.processing || !dirty.length}
                        >
                            <Save />
                            Guardar cambios ({dirty.length})
                        </Button>
                    </div>
                )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {Object.entries({
                    ...list.data?.totals,
                    ...list.data?.fundingTotals,
                }).map(([name, amount]) => (
                    <div key={name} className="bg-card rounded-lg border p-3">
                        <p className="text-muted-foreground text-sm">
                            {name.startsWith('planned')
                                ? 'Presupuestado'
                                : name.startsWith('linked')
                                  ? 'Ejecutado vinculado'
                                  : name.startsWith('pending')
                                    ? 'Ejecutado pendiente'
                                    : 'Ejecutado total'}{' '}
                            · {name.endsWith('USD') ? 'USD' : 'NIO'}
                        </p>
                        <p className="font-semibold tabular-nums">
                            {formatAmount(amount)}
                        </p>
                    </div>
                ))}
            </div>
            {summary && (
                <div role="status" className="bg-muted rounded-lg p-3 text-sm">
                    <p>
                        {summary.created} creados · {summary.updated} corregidos
                        · {summary.voided} anulados · {summary.pending}{' '}
                        pendientes
                    </p>
                    {summary.warnings.map((w) => (
                        <p key={w.expense_id}>
                            {w.message} Gasto #{w.expense_id}.
                        </p>
                    ))}
                </div>
            )}
            <InputError message={errors.request_key || errors.rows} />
            {canManage && (
                <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
                    <ChoiceField
                        label="Asignación común para filas modificadas"
                        value={common}
                        optional
                        emptyLabel="Selecciona una asignación"
                        options={(list.data?.allocations ?? []).map((a) => ({
                            value: String(a.id),
                            label: `${a.reference} · ${a.period_year} · ${a.available} ${a.currency} disponibles`,
                        }))}
                        onChange={setCommon}
                    />
                    <Button
                        variant="outline"
                        disabled={!common || !dirty.length || form.processing}
                        onClick={() => {
                            const allocation = list.data?.allocations.find(
                                (a) => String(a.id) === common,
                            );
                            if (allocation) {
                                key.current = operationKey();
                                setDrafts((current) =>
                                    Object.fromEntries(
                                        Object.entries(current).map(
                                            ([k, row]) => [
                                                k,
                                                row.currency ===
                                                    allocation.currency &&
                                                !row.void
                                                    ? {
                                                          ...row,
                                                          budget_allocation_id:
                                                              common,
                                                      }
                                                    : row,
                                            ],
                                        ),
                                    ),
                                );
                            }
                        }}
                    >
                        Aplicar a filas compatibles
                    </Button>
                </div>
            )}
            <LoadState {...list} />
            <div className="space-y-3">
                {visible.map((row) => {
                    const index = dirty.findIndex((r) => r.key === row.key);
                    const error = (field: string) =>
                        errors[`rows.${index}.${field}`];
                    const disabled =
                        form.processing ||
                        Boolean(row.voided_at) ||
                        (!drafts[row.key] && dirty.length >= 100);
                    const allocations =
                        list.data?.allocations.filter(
                            (a) => a.currency === row.currency,
                        ) ?? [];
                    const options = allocations.map((a) => ({
                        value: String(a.id),
                        label: `${a.reference} · ${a.period_year} · ${a.available} ${a.currency}`,
                    }));
                    if (
                        row.budget_allocation_id &&
                        !options.some(
                            (a) => a.value === row.budget_allocation_id,
                        )
                    )
                        options.push({
                            value: row.budget_allocation_id,
                            label:
                                row.allocation?.reference ??
                                'Asignación no disponible',
                        });
                    return (
                        <div
                            key={row.key}
                            className="bg-card min-w-0 space-y-3 rounded-lg border p-3"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Badge variant="outline">
                                    {row.voided_at || row.void
                                        ? 'Anulado'
                                        : labels[row.funding_status]}
                                </Badge>
                                {row.id && (
                                    <span className="text-muted-foreground text-xs">
                                        Gasto #{row.id}
                                    </span>
                                )}
                            </div>
                            {canManage ? (
                                <>
                                    <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_0.7fr_1fr_2fr]">
                                        <RecordField
                                            required
                                            label="Concepto"
                                            value={row.concept}
                                            onChange={(value) =>
                                                change(row, { concept: value })
                                            }
                                            disabled={disabled}
                                            error={error('concept')}
                                        />
                                        <RecordField
                                            required
                                            label="Importe"
                                            type="money"
                                            value={row.amount}
                                            onChange={(value) =>
                                                change(row, { amount: value })
                                            }
                                            disabled={disabled}
                                            error={error('amount')}
                                        />
                                        <ChoiceField
                                            label="Moneda"
                                            value={row.currency}
                                            options={['NIO', 'USD'].map(
                                                (value) => ({
                                                    value,
                                                    label: value,
                                                }),
                                            )}
                                            onChange={(currency) =>
                                                change(row, {
                                                    currency,
                                                    budget_allocation_id: '',
                                                })
                                            }
                                            disabled={disabled}
                                            error={error('currency')}
                                        />
                                        <ChoiceField
                                            label="Naturaleza"
                                            value={row.kind}
                                            options={[
                                                {
                                                    value: 'executed',
                                                    label: 'Ejecutado',
                                                },
                                                {
                                                    value: 'planned',
                                                    label: 'Presupuestado',
                                                },
                                            ]}
                                            onChange={(kind) =>
                                                change(row, { kind })
                                            }
                                            disabled={disabled}
                                            error={error('kind')}
                                        />
                                        <ChoiceField
                                            labelOptional
                                            label="Asignación presupuestaria"
                                            value={row.budget_allocation_id}
                                            optional
                                            emptyLabel="Pendiente de vinculación"
                                            options={options}
                                            onChange={(value) =>
                                                change(row, {
                                                    budget_allocation_id: value,
                                                })
                                            }
                                            disabled={disabled}
                                            error={error(
                                                'budget_allocation_id',
                                            )}
                                        />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <RecordField
                                            optional
                                            label="Observaciones"
                                            value={row.notes}
                                            onChange={(notes) =>
                                                change(row, { notes })
                                            }
                                            disabled={disabled}
                                            error={error('notes')}
                                        />
                                        {row.id && (
                                            <RecordField
                                                label="Motivo de corrección o anulación"
                                                required
                                                value={row.reason}
                                                onChange={(reason) =>
                                                    change(row, { reason })
                                                }
                                                disabled={disabled}
                                                error={error('reason')}
                                            />
                                        )}
                                    </div>
                                    <InputError
                                        message={
                                            error('id') || error('lock_version')
                                        }
                                    />
                                    {!row.voided_at && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={form.processing}
                                            onClick={() => {
                                                if (row.id)
                                                    change(row, {
                                                        void: !row.void,
                                                    });
                                                else
                                                    setDrafts((current) => {
                                                        const next = {
                                                            ...current,
                                                        };
                                                        delete next[row.key];
                                                        return next;
                                                    });
                                            }}
                                        >
                                            {row.void ? <Undo2 /> : <Trash2 />}
                                            {row.id
                                                ? row.void
                                                    ? 'Conservar gasto'
                                                    : 'Anular gasto'
                                                : 'Quitar fila'}
                                        </Button>
                                    )}
                                </>
                            ) : (
                                <>
                                    <p className="font-medium break-words">
                                        {row.concept} ·{' '}
                                        {formatAmount(row.amount)}{' '}
                                        {row.currency} ·{' '}
                                        {row.kind === 'planned'
                                            ? 'Presupuestado'
                                            : 'Ejecutado'}
                                    </p>
                                    <p className="text-muted-foreground text-sm break-words">
                                        {row.allocation?.reference ??
                                            'Sin asignación'}{' '}
                                        · {row.notes || 'Sin observaciones'}
                                    </p>
                                </>
                            )}
                        </div>
                    );
                })}
                {!list.loading &&
                    !list.error &&
                    list.data &&
                    !visible.length && (
                        <p className="text-muted-foreground text-sm">
                            No hay gastos. Añade las filas que necesites y
                            guarda una sola vez.
                        </p>
                    )}
            </div>
            {dirty.length > 0 && (
                <div className="space-y-1 text-sm" role="alert">
                    {Object.entries(errors)
                        .filter(([field]) => field.startsWith('rows.'))
                        .map(([field, message]) => (
                            <p className="text-destructive" key={field}>
                                {message}
                            </p>
                        ))}
                    <p className="text-muted-foreground">
                        {dirty.length} filas modificadas de un máximo de 100. El
                        borrador se conserva al cambiar de página.
                    </p>
                </div>
            )}
            <Pager
                page={list.data?.expenses}
                onPage={setPage}
                disabled={list.loading || form.processing}
            />
        </section>
    );
}
