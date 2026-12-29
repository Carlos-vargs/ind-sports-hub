import InputError from '@/Components/InputError';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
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
import routes from '@/routes/budget';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useRef, useState } from 'react';
import { months } from './types';

export default function Create({
    federations,
    today,
    year,
    month,
    banks,
    selectedFederationId,
    fundingRequest,
}: {
    federations: {
        id: number;
        name: string;
        acronym: string;
        bank_accounts: {
            id: number;
            bank_code: string;
            account_number: string;
            holder: string;
            label: string | null;
            currency: string;
        }[];
    }[];
    selectedFederationId: number | null;
    fundingRequest?: {
        id: number;
        amount: string;
        currency: string;
        title: string;
        concept: string;
        exchange_rate: string;
        equivalents: Record<string, string>;
    } | null;
    banks: Record<string, string>;
    today: string;
    year: number;
    month: number;
}) {
    const form = useForm({
        federation_id: selectedFederationId ? String(selectedFederationId) : '',
        funding_request_id: fundingRequest ? String(fundingRequest.id) : '',
        reference: '',
        amount: fundingRequest?.amount ?? '',
        issued_on: today,
        period_year: String(year),
        period_month: String(month),
        rendered_amount: '',
        bank_account_id: '',
        rendered_year: '',
        rendered_month: '',
        concept: fundingRequest?.concept ?? '',
        check_number: '',
        transfer_number: '',
        observations: '',
        daf_responsible: '',
        planning_responsible: '',
        federation_followup_responsible: '',
        accounting_analyst: '',
    });
    const [refreshingAccounts, setRefreshingAccounts] = useState(false);
    const [accountSelectorOpen, setAccountSelectorOpen] = useState(false);
    const accountsRequestPending = useRef(false);
    const selectedFederation = federations.find(
        (f) => String(f.id) === form.data.federation_id,
    );
    const accounts = selectedFederation?.bank_accounts ?? [];
    const selectedAccount = accounts.find(
        (account) => String(account.id) === form.data.bank_account_id,
    );
    const unit = selectedAccount
        ? selectedAccount.currency === 'USD'
            ? 'US$'
            : 'C$'
        : 'moneda de la cuenta';
    const refreshAccounts = (
        federationId = form.data.federation_id,
        accountId = form.data.bank_account_id,
        openSelector = false,
    ) => {
        if (!federationId || accountsRequestPending.current) return;

        accountsRequestPending.current = true;
        router.reload({
            only: ['federations'],
            onStart: () => setRefreshingAccounts(true),
            onFinish: () => {
                accountsRequestPending.current = false;
                setRefreshingAccounts(false);
            },
            onSuccess: (page) => {
                const refreshed = page.props.federations as typeof federations;
                const available =
                    refreshed.find((f) => String(f.id) === federationId)
                        ?.bank_accounts ?? [];
                if (
                    accountId &&
                    !available.some((a) => String(a.id) === accountId)
                ) {
                    form.setData('bank_account_id', '');
                }
                if (openSelector) setAccountSelectorOpen(true);
            },
        });
    };
    const field = (
        key: keyof typeof form.data,
        label: string,
        type: 'text' | 'textarea' | 'number' | 'date' | 'money' = 'text',
        required = false,
    ) => (
        <RecordField
            key={key}
            label={label}
            type={
                key === 'period_year' || key === 'rendered_year' ? 'year' : type
            }
            required={
                required ||
                (key === 'rendered_year' && !!form.data.rendered_month) ||
                (key === 'rendered_month' && !!form.data.rendered_year)
            }
            optional={
                !required &&
                !(key === 'rendered_year' && !!form.data.rendered_month) &&
                !(key === 'rendered_month' && !!form.data.rendered_year)
            }
            maxLength={type === 'textarea' ? 5000 : 255}
            value={form.data[key]}
            onChange={(v) => form.setData(key, v)}
            error={form.errors[key]}
            disabled={form.processing || (!!fundingRequest && key === 'amount')}
        />
    );
    return (
        <AppLayout title="Nueva asignación">
            <Head title="Nueva asignación presupuestaria" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <Button variant="ghost" asChild>
                    <Link href={routes.index.url()}>
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Volver a asignaciones
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-semibold">
                        Nueva asignación presupuestaria
                    </h2>
                    <p className="text-muted-foreground mt-1">
                        El movimiento se enviará a la federación en estado
                        pendiente.
                    </p>
                </div>
                {fundingRequest && (
                    <div className="bg-muted space-y-2 rounded-lg p-4">
                        <p className="font-medium">
                            Solicitud #{fundingRequest.id} ·{' '}
                            {fundingRequest.title}
                        </p>
                        <p>
                            Solicitado: {formatAmount(fundingRequest.amount)}{' '}
                            {fundingRequest.currency}. Equivale a{' '}
                            {formatAmount(
                                fundingRequest.equivalents[
                                    fundingRequest.currency === 'NIO'
                                        ? 'USD'
                                        : 'NIO'
                                ],
                            )}{' '}
                            {fundingRequest.currency === 'NIO' ? 'USD' : 'NIO'}.
                        </p>
                        <p className="text-muted-foreground text-sm">
                            Tipo de cambio: 1 USD = C${' '}
                            {fundingRequest.exchange_rate}. El monto asignado se
                            ajusta a la moneda de la cuenta seleccionada.
                        </p>
                    </div>
                )}
                <InputError message={form.errors.funding_request_id} />
                <form
                    noValidate
                    className="space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(routes.store.url());
                    }}
                >
                    <RecordSection title="Destino y asignación">
                        <div className="space-y-2">
                            <Label htmlFor="budget-federation">
                                Federación receptora
                            </Label>
                            <Select
                                disabled={
                                    form.processing ||
                                    refreshingAccounts ||
                                    !!fundingRequest
                                }
                                value={form.data.federation_id}
                                onValueChange={(v) => {
                                    if (!v || v === form.data.federation_id)
                                        return;

                                    form.setData({
                                        ...form.data,
                                        federation_id: v,
                                        bank_account_id: '',
                                    });
                                    form.clearErrors('bank_account_id');
                                    refreshAccounts(v, '');
                                }}
                            >
                                <SelectTrigger
                                    id="budget-federation"
                                    className="w-full"
                                >
                                    <SelectValue placeholder="Seleccionar federación" />
                                </SelectTrigger>
                                <SelectContent>
                                    {federations.map((f) => (
                                        <SelectItem
                                            value={String(f.id)}
                                            key={f.id}
                                        >
                                            {f.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.federation_id} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="budget-account">
                                Cuenta destino de la federación
                            </Label>
                            <Select
                                open={accountSelectorOpen}
                                value={form.data.bank_account_id}
                                disabled={
                                    form.processing ||
                                    !form.data.federation_id ||
                                    refreshingAccounts
                                }
                                onOpenChange={(open) => {
                                    if (open) {
                                        refreshAccounts(
                                            form.data.federation_id,
                                            form.data.bank_account_id,
                                            true,
                                        );
                                    } else {
                                        setAccountSelectorOpen(false);
                                    }
                                }}
                                onValueChange={(value) => {
                                    if (value) {
                                        const account = accounts.find(
                                            (account) =>
                                                String(account.id) === value,
                                        );
                                        form.setData({
                                            ...form.data,
                                            bank_account_id: value,
                                            amount:
                                                fundingRequest && account
                                                    ? fundingRequest
                                                          .equivalents[
                                                          account.currency
                                                      ]
                                                    : form.data.amount,
                                        });
                                    }
                                }}
                            >
                                <SelectTrigger
                                    id="budget-account"
                                    className="w-full"
                                >
                                    <SelectValue
                                        placeholder={
                                            refreshingAccounts
                                                ? 'Cargando cuentas…'
                                                : !form.data.federation_id
                                                  ? 'Selecciona primero una federación'
                                                  : accounts.length
                                                    ? 'Seleccionar cuenta bancaria'
                                                    : 'Sin cuentas activas configuradas'
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {(refreshingAccounts ||
                                        accounts.length === 0) && (
                                        <p
                                            className="text-muted-foreground px-2 py-3 text-sm"
                                            role="status"
                                        >
                                            {refreshingAccounts
                                                ? 'Cargando cuentas…'
                                                : 'Sin cuentas activas configuradas'}
                                        </p>
                                    )}
                                    {accounts.map((account) => (
                                        <SelectItem
                                            key={account.id}
                                            value={String(account.id)}
                                            disabled={refreshingAccounts}
                                        >
                                            {banks[account.bank_code]} ·{' '}
                                            {account.account_number} ·{' '}
                                            {account.label || account.holder} ·{' '}
                                            {account.currency === 'USD'
                                                ? 'US$'
                                                : 'C$'}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={form.errors.bank_account_id} />
                            {form.data.federation_id &&
                                !refreshingAccounts &&
                                accounts.length === 0 && (
                                    <p className="text-muted-foreground text-sm">
                                        {selectedFederation?.acronym} no tiene
                                        cuentas bancarias activas configuradas.
                                        Su encargado debe registrarlas antes de
                                        enviar una asignación.
                                    </p>
                                )}
                            {selectedAccount && (
                                <p className="text-muted-foreground text-sm">
                                    Los montos se registrarán en{' '}
                                    {selectedAccount.currency === 'USD'
                                        ? 'dólares (USD)'
                                        : 'córdobas (NIO)'}
                                    , según la cuenta destino.
                                </p>
                            )}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            {field('reference', 'Referencia')}
                            {field(
                                'issued_on',
                                'Fecha de emisión',
                                'date',
                                true,
                            )}
                            {field(
                                'amount',
                                `Monto asignado (${unit}; ejemplo: 1500.50)`,
                                'money',
                                true,
                            )}
                            {field(
                                'period_year',
                                'Año de la asignación',
                                'number',
                                true,
                            )}
                        </div>
                        <Label htmlFor="budget-month">
                            Mes de la asignación
                        </Label>
                        <Select
                            value={form.data.period_month}
                            disabled={form.processing}
                            onValueChange={(v) =>
                                form.setData('period_month', v)
                            }
                        >
                            <SelectTrigger id="budget-month">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {months.map((name, i) => (
                                    <SelectItem
                                        value={String(i + 1)}
                                        key={name}
                                    >
                                        {name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <InputError message={form.errors.period_month} />
                        {field('concept', 'Concepto', 'textarea', true)}
                    </RecordSection>
                    <RecordSection
                        title="Información administrativa"
                        description="Información complementaria del documento físico. La referencia se genera automáticamente cuando queda vacía."
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            {field(
                                'rendered_year',
                                'Año rendido por la FDN',
                                'number',
                            )}
                            {field(
                                'rendered_month',
                                'Mes rendido por la FDN (1–12)',
                                'number',
                            )}
                            {field(
                                'rendered_amount',
                                `Monto de la asignación del período rendido (${unit})`,
                                'money',
                            )}
                            {field('check_number', 'Número de cheque')}
                            {field(
                                'transfer_number',
                                'Número de transferencia',
                            )}
                        </div>
                        {field('observations', 'Observaciones', 'textarea')}
                    </RecordSection>
                    <RecordSection
                        title="Responsables informados"
                        description="Identificación administrativa de los responsables. Registra los nombres correspondientes al movimiento."
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            {field(
                                'daf_responsible',
                                'División Administrativa Financiera',
                            )}
                            {field(
                                'planning_responsible',
                                'División de Planificación',
                            )}
                            {field(
                                'federation_followup_responsible',
                                'Seguimiento a Federaciones',
                            )}
                            {field(
                                'accounting_analyst',
                                'Analista contable FDN',
                            )}
                        </div>
                    </RecordSection>
                    <Button
                        type="submit"
                        disabled={
                            form.processing ||
                            refreshingAccounts ||
                            !selectedAccount ||
                            (!!fundingRequest && form.data.amount === '0.00')
                        }
                    >
                        {form.processing
                            ? 'Enviando…'
                            : fundingRequest
                              ? 'Aprobar y generar asignación'
                              : 'Crear y enviar asignación'}
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
