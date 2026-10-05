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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import roles from '@/routes/admin/roles';
import { Link, useForm } from '@inertiajs/react';
import { LoaderCircle, Save } from 'lucide-react';
import { type FormEventHandler } from 'react';

export type EditableRole = {
    id: number;
    name: string;
    permission_ids: number[];
    is_system: boolean;
};

export default function RoleForm({
    permissions,
    role,
}: {
    permissions: PermissionOption[];
    role?: EditableRole;
}) {
    const { data, setData, post, put, errors, processing } = useForm({
        name: role?.name ?? '',
        permission_ids: role?.permission_ids ?? [],
    });
    const submit: FormEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        role ? put(roles.update.url(role.id)) : post(roles.store.url());
    };

    return (
        <Card className="rounded-lg shadow-none">
            <CardHeader className="border-b">
                <CardTitle>Configuración del rol</CardTitle>
                <CardDescription>
                    Define el nombre y las capacidades heredadas por sus
                    usuarios.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form noValidate className="space-y-6" onSubmit={submit}>
                    <div className="space-y-2">
                        <Label htmlFor="role-name">Nombre</Label>
                        <Input
                            id="role-name"
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            disabled={role?.is_system}
                            required
                            autoFocus
                        />
                        <InputError message={errors.name} />
                        {role?.is_system ? (
                            <p className="text-muted-foreground text-xs">
                                El nombre del rol Administrador está protegido.
                            </p>
                        ) : null}
                    </div>
                    <div className="space-y-3">
                        <div>
                            <h3 className="font-medium">Permisos del rol</h3>
                            <p className="text-muted-foreground text-sm">
                                Los usuarios relacionados heredarán estas
                                capacidades.
                            </p>
                        </div>
                        <PermissionMatrix
                            permissions={permissions}
                            selectedIds={data.permission_ids}
                            onChange={(ids) => setData('permission_ids', ids)}
                        />
                        <InputError message={errors.permission_ids} />
                    </div>
                    <div className="flex justify-end gap-3 border-t pt-6">
                        <Button variant="outline" asChild>
                            <Link href={roles.index.url()}>Cancelar</Link>
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <LoaderCircle className="animate-spin" />
                            ) : (
                                <Save />
                            )}
                            Guardar rol
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
