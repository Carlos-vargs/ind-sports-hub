import InputError from '@/Components/InputError';
import { RecordField, RecordSection } from '@/components/sports/record-fields';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { MultiSelect } from '@/components/ui/multi-select';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import federations from '@/routes/federations';
import bankRoutes from '@/routes/federations/bank-accounts';
import { Head, Link, useForm } from '@inertiajs/react';

type Account = {
    id: number | null;
    bank_code: string;
    account_number: string;
    holder: string;
    label: string;
    currency: string;
    is_active: boolean;
};
export default function BankAccounts({
    federation,
    banks,
    accounts,
}: {
    federation: {
        id: number;
        name: string;
        acronym: string;
        bank_codes: string[] | null;
    };
    banks: Record<string, string>;
    accounts: (Omit<Account, 'label'> & { label: string | null })[];
}) {
    const form = useForm({
        bank_codes: federation.bank_codes ?? [],
        accounts: accounts.map((a) => ({
            ...a,
            label: a.label ?? '',
        })) as Account[],
    });
    const change = (index: number, patch: Partial<Account>) =>
        form.setData(
            'accounts',
            form.data.accounts.map((a, i) =>
                i === index ? { ...a, ...patch } : a,
            ),
        );
    const error = (field: string) =>
        (form.errors as Record<string, string>)[field];
    return (
        <AppLayout title="Cuentas bancarias">
            <Head title={`Cuentas bancarias · ${federation.acronym}`} />
            <div className="mx-auto max-w-5xl space-y-6">
                <Button variant="ghost" asChild>
                    <Link href={federations.show.url(federation.id)}>
                        Volver a {federation.acronym}
                    </Link>
                </Button>
                <div>
                    <h2 className="text-2xl font-semibold">
                        Bancos y cuentas de {federation.name}
                    </h2>
                    <p className="text-muted-foreground mt-2">
                        Selecciona los bancos de la federación y registra sus
                        cuentas. Las asignaciones utilizarán una cuenta activa
                        en córdobas.
                    </p>
                </div>
                {form.recentlySuccessful && (
                    <p role="status" className="text-sm">
                        Configuración bancaria guardada.
                    </p>
                )}
                <form
                    noValidate
                    className="space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.put(bankRoutes.update.url(federation.id), {
                            preserveScroll: true,
                        });
                    }}
                >
                    <RecordSection title="Bancos de la federación">
                        <Label htmlFor="federation-banks">Bancos</Label>
                        <MultiSelect
                            id="federation-banks"
                            label="Bancos de la federación"
                            options={banks}
                            value={form.data.bank_codes}
                            onChange={(bank_codes) =>
                                form.setData({
                                    bank_codes,
                                    accounts: form.data.accounts.filter((a) =>
                                        bank_codes.includes(a.bank_code),
                                    ),
                                })
                            }
                            disabled={form.processing}
                        />
                        <InputError
                            message={
                                form.errors.bank_codes || error('bank_codes.0')
                            }
                        />
                    </RecordSection>
                    <RecordSection
                        title="Cuentas bancarias"
                        description="Puedes agregar varias cuentas por banco. Desactiva las cuentas que ya no deban recibir asignaciones; los movimientos anteriores conservarán sus datos."
                    >
                        {form.data.accounts.map((account, index) => (
                            <div
                                key={account.id ?? `new-${index}`}
                                className="space-y-4 rounded-lg border p-4"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="font-medium">
                                        Cuenta {index + 1}
                                    </h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={form.processing}
                                        onClick={() =>
                                            account.id
                                                ? change(index, {
                                                      is_active:
                                                          !account.is_active,
                                                  })
                                                : form.setData(
                                                      'accounts',
                                                      form.data.accounts.filter(
                                                          (_, i) => i !== index,
                                                      ),
                                                  )
                                        }
                                    >
                                        {account.id
                                            ? account.is_active
                                                ? 'Desactivar'
                                                : 'Activar'
                                            : 'Quitar cuenta'}
                                    </Button>
                                </div>
                                <p className="text-muted-foreground text-sm">
                                    {account.is_active ? 'Activa' : 'Inactiva'}
                                </p>
                                <Label htmlFor={`bank-${index}`}>
                                    Banco de la cuenta
                                </Label>
                                <Select
                                    value={account.bank_code}
                                    disabled={form.processing}
                                    onValueChange={(bank_code) =>
                                        change(index, { bank_code })
                                    }
                                >
                                    <SelectTrigger
                                        id={`bank-${index}`}
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Seleccionar banco" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {form.data.bank_codes.map((code) => (
                                            <SelectItem key={code} value={code}>
                                                {banks[code]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={error(
                                        `accounts.${index}.bank_code`,
                                    )}
                                />
                                <div className="grid gap-4 sm:grid-cols-2">
                                    {(
                                        [
                                            'account_number',
                                            'holder',
                                            'label',
                                        ] as const
                                    ).map((key) => (
                                        <RecordField
                                            optional={key === 'label'}
                                            key={key}
                                            label={
                                                {
                                                    account_number:
                                                        'Número de cuenta',
                                                    holder: 'Titular de la cuenta',
                                                    label: 'Nombre de la cuenta',
                                                }[key]
                                            }
                                            value={account[key]}
                                            onChange={(value) =>
                                                change(index, { [key]: value })
                                            }
                                            error={error(
                                                `accounts.${index}.${key}`,
                                            )}
                                            required={key !== 'label'}
                                            maxLength={
                                                key === 'account_number'
                                                    ? 50
                                                    : key === 'label'
                                                      ? 100
                                                      : 255
                                            }
                                            disabled={form.processing}
                                        />
                                    ))}
                                    <div className="space-y-2">
                                        <Label htmlFor={`currency-${index}`}>
                                            Moneda
                                        </Label>
                                        <Select
                                            value={account.currency}
                                            disabled={form.processing}
                                            onValueChange={(currency) =>
                                                change(index, { currency })
                                            }
                                        >
                                            <SelectTrigger
                                                id={`currency-${index}`}
                                                className="w-full"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="NIO">
                                                    Córdobas (C$)
                                                </SelectItem>
                                                <SelectItem value="USD">
                                                    Dólares (US$)
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <InputError
                                            message={error(
                                                `accounts.${index}.currency`,
                                            )}
                                        />
                                    </div>
                                </div>
                                <InputError
                                    message={error(`accounts.${index}.id`)}
                                />
                            </div>
                        ))}
                        <InputError message={form.errors.accounts} />
                        <Button
                            type="button"
                            variant="outline"
                            disabled={
                                form.processing || !form.data.bank_codes.length
                            }
                            onClick={() =>
                                form.setData('accounts', [
                                    ...form.data.accounts,
                                    {
                                        id: null,
                                        bank_code: form.data.bank_codes[0],
                                        account_number: '',
                                        holder: federation.name,
                                        label: '',
                                        currency: 'NIO',
                                        is_active: true,
                                    },
                                ])
                            }
                        >
                            Agregar cuenta bancaria
                        </Button>
                    </RecordSection>
                    <Button disabled={form.processing}>
                        {form.processing
                            ? 'Guardando…'
                            : 'Guardar configuración bancaria'}
                    </Button>
                </form>
            </div>
        </AppLayout>
    );
}
