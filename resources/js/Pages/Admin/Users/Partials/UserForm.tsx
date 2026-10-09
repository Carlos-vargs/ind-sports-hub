import InputError from '@/Components/InputError';
import PermissionMatrix, {
    type PermissionOption,
} from '@/components/admin/permission-matrix';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fieldLabel } from '@/lib/field-label';
import users from '@/routes/admin/users';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';

export type UserFormOptions = {
    departments: Array<{ value: string; label: string }>;
    roles: Array<{ id: number; name: string }>;
    permissions: PermissionOption[];
    federations: Array<{ id: number; name: string; acronym: string }>;
};

export type EditableUser = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    department: string;
    address: string | null;
    role_ids: number[];
    permission_ids: number[];
    federation_ids: number[];
};

type UserFormValues = {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    department: string;
    address: string;
    password: string;
    password_confirmation: string;
    role_ids: number[];
    permission_ids: number[];
    federation_ids: number[];
};

function toggleId(ids: number[], id: number, checked: boolean): number[] {
    return checked ? [...ids, id] : ids.filter((value) => value !== id);
}

export default function UserForm({
    options,
    user,
}: {
    options: UserFormOptions;
    user?: EditableUser;
}) {
    const { data, setData, post, put, errors, processing } =
        useForm<UserFormValues>({
            first_name: user?.first_name ?? '',
            last_name: user?.last_name ?? '',
            email: user?.email ?? '',
            phone: user?.phone ?? '',
            department: user?.department ?? '',
            address: user?.address ?? '',
            password: '',
            password_confirmation: '',
            role_ids: user?.role_ids ?? [],
            permission_ids: user?.permission_ids ?? [],
            federation_ids: user?.federation_ids ?? [],
        });

    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        user ? put(users.update.url(user.id)) : post(users.store.url());
    };

    return (
        <form noValidate className="space-y-6" onSubmit={submit}>
            <Card className="rounded-lg shadow-none">
                <CardHeader className="border-b">
                    <CardTitle>Información del usuario</CardTitle>
                    <CardDescription>
                        Datos personales y credenciales de acceso.
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="first-name">Nombres</Label>
                        <Input
                            id="first-name"
                            value={data.first_name}
                            onChange={(event) =>
                                setData('first_name', event.target.value)
                            }
                            required
                            autoFocus
                        />
                        <InputError message={errors.first_name} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="last-name">Apellidos</Label>
                        <Input
                            id="last-name"
                            value={data.last_name}
                            onChange={(event) =>
                                setData('last_name', event.target.value)
                            }
                            required
                        />
                        <InputError message={errors.last_name} />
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
                        />
                        <InputError message={errors.email} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phone">
                            {fieldLabel('Teléfono', true)}
                        </Label>
                        <Input
                            id="phone"
                            value={data.phone}
                            onChange={(event) =>
                                setData('phone', event.target.value)
                            }
                        />
                        <InputError message={errors.phone} />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="department">
                            Departamento o región
                        </Label>
                        <Select
                            value={data.department}
                            onValueChange={(value) =>
                                setData('department', value)
                            }
                        >
                            <SelectTrigger id="department" className="w-full">
                                <SelectValue placeholder="Selecciona una ubicación" />
                            </SelectTrigger>
                            <SelectContent>
                                {options.departments.map((department) => (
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
                    <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="address">
                            {fieldLabel('Dirección', true)}
                        </Label>
                        <Textarea
                            id="address"
                            value={data.address}
                            onChange={(event) =>
                                setData('address', event.target.value)
                            }
                            rows={3}
                        />
                        <InputError message={errors.address} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">
                            {fieldLabel(
                                user ? 'Nueva contraseña' : 'Contraseña',
                                !!user && !data.password,
                            )}
                        </Label>
                        <Input
                            id="password"
                            type="password"
                            value={data.password}
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
                            required={!user}
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password-confirmation">
                            {fieldLabel(
                                'Confirmar contraseña',
                                !!user && !data.password,
                            )}
                        </Label>
                        <Input
                            id="password-confirmation"
                            type="password"
                            value={data.password_confirmation}
                            onChange={(event) =>
                                setData(
                                    'password_confirmation',
                                    event.target.value,
                                )
                            }
                            required={!user || Boolean(data.password)}
                            autoComplete="new-password"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="rounded-lg shadow-none">
                <CardHeader className="border-b">
                    <CardTitle>Acceso institucional</CardTitle>
                    <CardDescription>
                        Relaciona roles, permisos directos y federaciones.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-7">
                    <div className="space-y-3">
                        <div>
                            <h3 className="font-medium">Roles</h3>
                            <p className="text-muted-foreground text-sm">
                                Los permisos del rol se heredan automáticamente.
                            </p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {options.roles.map((role) => (
                                <Label
                                    key={role.id}
                                    htmlFor={`role-${role.id}`}
                                    className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 font-normal"
                                >
                                    <Checkbox
                                        id={`role-${role.id}`}
                                        checked={data.role_ids.includes(
                                            role.id,
                                        )}
                                        onCheckedChange={(value) =>
                                            setData(
                                                'role_ids',
                                                toggleId(
                                                    data.role_ids,
                                                    role.id,
                                                    value === true,
                                                ),
                                            )
                                        }
                                    />
                                    {role.name}
                                </Label>
                            ))}
                        </div>
                        <InputError message={errors.role_ids} />
                    </div>

                    <div className="space-y-3">
                        <div>
                            <h3 className="font-medium">Permisos directos</h3>
                            <p className="text-muted-foreground text-sm">
                                Excepciones asignadas al usuario además de sus
                                roles.
                            </p>
                        </div>
                        <PermissionMatrix
                            permissions={options.permissions}
                            selectedIds={data.permission_ids}
                            onChange={(ids) => setData('permission_ids', ids)}
                        />
                        <InputError message={errors.permission_ids} />
                    </div>

                    <div className="space-y-3">
                        <div>
                            <h3 className="font-medium">
                                Federaciones asignadas
                            </h3>
                            <p className="text-muted-foreground text-sm">
                                Ámbito institucional relacionado con la cuenta.
                            </p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {options.federations.map((federation) => (
                                <Label
                                    key={federation.id}
                                    htmlFor={`federation-${federation.id}`}
                                    className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 font-normal"
                                >
                                    <Checkbox
                                        id={`federation-${federation.id}`}
                                        checked={data.federation_ids.includes(
                                            federation.id,
                                        )}
                                        onCheckedChange={(value) =>
                                            setData(
                                                'federation_ids',
                                                toggleId(
                                                    data.federation_ids,
                                                    federation.id,
                                                    value === true,
                                                ),
                                            )
                                        }
                                    />
                                    <span className="truncate">
                                        {federation.acronym} · {federation.name}
                                    </span>
                                </Label>
                            ))}
                        </div>
                        <InputError message={errors.federation_ids} />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
                <Button variant="outline" asChild>
                    <Link href={users.index.url()}>Cancelar</Link>
                </Button>
                <Button type="submit" disabled={processing}>
                    {processing ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <Save />
                    )}
                    {user ? 'Guardar usuario' : 'Crear usuario'}
                </Button>
            </div>
        </form>
    );
}
