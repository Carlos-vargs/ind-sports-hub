import InputError from '@/Components/InputError';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { fieldLabel } from '@/lib/field-label';
import profile from '@/routes/profile';
import { PageProps } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Check, ChevronDown, CircleCheck, LoaderCircle } from 'lucide-react';
import { FormEventHandler } from 'react';
import { type DepartmentOption, type FederationOption } from '../Edit';

type ProfileForm = {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    department: string;
    address: string;
    federation_ids: number[];
    role: string | null;
};

const ROLE_LABELS: Record<string, string> = {
    'super-admin': 'Superadministrador',
    'ind-admin': 'Administrador IND',
    'federation-manager': 'Gestor de federación',
    'technical-staff': 'Personal técnico',
    viewer: 'Consulta',
};

function roleLabel(role: string): string {
    return ROLE_LABELS[role] ?? role;
}

export default function UpdateProfileInformationForm({
    mustVerifyEmail,
    status,
    departments,
    currentRole,
    canManageRoles,
    availableRoles,
    canAssignFederations,
    availableFederations,
    assignedFederationIds,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    departments: DepartmentOption[];
    currentRole: string | null;
    canManageRoles: boolean;
    availableRoles: string[];
    canAssignFederations: boolean;
    availableFederations: FederationOption[];
    assignedFederationIds: number[];
}) {
    const user = usePage<PageProps>().props.auth.user;
    const {
        data,
        setData,
        patch,
        errors,
        processing,
        recentlySuccessful,
        reset,
    } = useForm<ProfileForm>({
        first_name: user.first_name ?? '',
        last_name: user.last_name ?? '',
        email: user.email,
        phone: user.phone ?? '',
        department: user.department ?? '',
        address: user.address ?? '',
        federation_ids: assignedFederationIds,
        role: currentRole,
    });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        patch(profile.update.url(), { preserveScroll: true });
    };

    return (
        <Card className="rounded-lg">
            <CardHeader>
                <CardTitle>Datos personales</CardTitle>
                <CardDescription>
                    Actualiza la información asociada a tu cuenta institucional.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form noValidate onSubmit={submit} className="space-y-6">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="first_name">Nombre</Label>
                            <Input
                                id="first_name"
                                value={data.first_name}
                                onChange={(event) =>
                                    setData('first_name', event.target.value)
                                }
                                required
                                autoComplete="given-name"
                                aria-invalid={Boolean(errors.first_name)}
                            />
                            <InputError message={errors.first_name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="last_name">Apellido</Label>
                            <Input
                                id="last_name"
                                value={data.last_name}
                                onChange={(event) =>
                                    setData('last_name', event.target.value)
                                }
                                required
                                autoComplete="family-name"
                                aria-invalid={Boolean(errors.last_name)}
                            />
                            <InputError message={errors.last_name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="department">
                                Departamento o región autónoma
                            </Label>
                            <Select
                                value={data.department || undefined}
                                onValueChange={(value) =>
                                    setData('department', value)
                                }
                            >
                                <SelectTrigger
                                    id="department"
                                    className="w-full"
                                    aria-invalid={Boolean(errors.department)}
                                >
                                    <SelectValue placeholder="Selecciona una opción" />
                                </SelectTrigger>
                                <SelectContent>
                                    {departments.map((department) => (
                                        <SelectItem
                                            key={department.value}
                                            value={department.value}
                                        >
                                            {department.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.department} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">
                                {fieldLabel('Teléfono', true)}
                            </Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={data.phone}
                                onChange={(event) =>
                                    setData('phone', event.target.value)
                                }
                                placeholder="+505 8888 8888"
                                autoComplete="tel"
                                aria-invalid={Boolean(errors.phone)}
                            />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Correo electrónico</Label>
                            <Input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(event) =>
                                    setData('email', event.target.value)
                                }
                                required
                                autoComplete="username"
                                aria-invalid={Boolean(errors.email)}
                            />
                            <InputError message={errors.email} />
                        </div>

                        {canAssignFederations ? (
                            <div className="space-y-2">
                                <Label htmlFor="federation_ids">
                                    {fieldLabel('Federaciones asignadas', true)}
                                </Label>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            id="federation_ids"
                                            type="button"
                                            variant="outline"
                                            className="w-full justify-between px-3 font-normal"
                                            aria-invalid={Boolean(
                                                errors.federation_ids,
                                            )}
                                        >
                                            <span className="truncate">
                                                {data.federation_ids.length ===
                                                0
                                                    ? 'Selecciona federaciones'
                                                    : data.federation_ids
                                                            .length === 1
                                                      ? '1 federación seleccionada'
                                                      : `${data.federation_ids.length} federaciones seleccionadas`}
                                            </span>
                                            <ChevronDown className="text-muted-foreground size-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="start"
                                        className="max-h-72"
                                    >
                                        <DropdownMenuLabel>
                                            Asignar federaciones
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {availableFederations.map(
                                            (federation) => (
                                                <DropdownMenuCheckboxItem
                                                    key={federation.id}
                                                    checked={data.federation_ids.includes(
                                                        federation.id,
                                                    )}
                                                    onSelect={(event) =>
                                                        event.preventDefault()
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        setData(
                                                            'federation_ids',
                                                            checked
                                                                ? [
                                                                      ...data.federation_ids,
                                                                      federation.id,
                                                                  ]
                                                                : data.federation_ids.filter(
                                                                      (id) =>
                                                                          id !==
                                                                          federation.id,
                                                                  ),
                                                        )
                                                    }
                                                >
                                                    <span className="flex min-w-0 items-center gap-2">
                                                        <span className="bg-muted flex size-7 shrink-0 items-center justify-center rounded text-[10px] font-semibold">
                                                            {federation.acronym.slice(
                                                                0,
                                                                4,
                                                            )}
                                                        </span>
                                                        <span className="truncate">
                                                            {federation.name}
                                                        </span>
                                                    </span>
                                                </DropdownMenuCheckboxItem>
                                            ),
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                {data.federation_ids.length ? (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {availableFederations
                                            .filter((federation) =>
                                                data.federation_ids.includes(
                                                    federation.id,
                                                ),
                                            )
                                            .map((federation) => (
                                                <span
                                                    key={federation.id}
                                                    className="bg-muted inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs"
                                                >
                                                    <Check className="size-3" />
                                                    {federation.acronym}
                                                </span>
                                            ))}
                                    </div>
                                ) : null}
                                <InputError message={errors.federation_ids} />
                            </div>
                        ) : null}

                        <div className="space-y-2">
                            <Label htmlFor="role">
                                {fieldLabel('Rol', true)}
                            </Label>
                            <Select
                                value={data.role ?? undefined}
                                onValueChange={(value) =>
                                    setData('role', value)
                                }
                                disabled={!canManageRoles}
                            >
                                <SelectTrigger
                                    id="role"
                                    className="w-full"
                                    aria-invalid={Boolean(errors.role)}
                                >
                                    <SelectValue placeholder="Sin rol asignado" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableRoles.map((role) => (
                                        <SelectItem key={role} value={role}>
                                            {roleLabel(role)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <p className="text-muted-foreground text-xs">
                                {canManageRoles
                                    ? 'Puedes cambiar el rol porque administras roles y permisos.'
                                    : 'Solo un administrador puede cambiar este rol.'}
                            </p>
                            <InputError message={errors.role} />
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="address">
                                {fieldLabel('Dirección', true)}
                            </Label>
                            <Input
                                id="address"
                                value={data.address}
                                onChange={(event) =>
                                    setData('address', event.target.value)
                                }
                                placeholder="Dirección domiciliar"
                                autoComplete="street-address"
                                aria-invalid={Boolean(errors.address)}
                            />
                            <InputError message={errors.address} />
                        </div>
                    </div>

                    {mustVerifyEmail && user.email_verified_at === null ? (
                        <div className="bg-muted/40 rounded-lg border p-4 text-sm">
                            <p>
                                Tu correo todavía no ha sido verificado.{' '}
                                <Link
                                    href={route('verification.send')}
                                    method="post"
                                    as="button"
                                    className="text-primary font-medium underline-offset-4 hover:underline"
                                >
                                    Reenviar correo de verificación
                                </Link>
                            </p>
                            {status === 'verification-link-sent' ? (
                                <p className="mt-2 text-emerald-700 dark:text-emerald-400">
                                    Enviamos un nuevo enlace de verificación.
                                </p>
                            ) : null}
                        </div>
                    ) : null}

                    <div className="flex flex-wrap items-center justify-end gap-3">
                        {recentlySuccessful ? (
                            <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
                                <CircleCheck className="size-4" />
                                Datos actualizados
                            </span>
                        ) : null}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => reset()}
                            disabled={processing}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <LoaderCircle className="animate-spin" />
                            ) : null}
                            Guardar cambios
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
