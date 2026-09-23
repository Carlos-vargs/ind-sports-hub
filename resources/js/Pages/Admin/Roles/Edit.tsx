import AdminNav from '@/components/admin/admin-nav';
import { type PermissionOption } from '@/components/admin/permission-matrix';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import RoleForm, { type EditableRole } from './Partials/RoleForm';

export default function Edit({
    role,
    permissions,
}: {
    role: EditableRole;
    permissions: PermissionOption[];
}) {
    return (
        <AppLayout title="Editar rol">
            <Head title="Editar rol" />
            <div className="mx-auto w-full max-w-6xl space-y-6">
                <div>
                    <p className="text-muted-foreground text-sm">
                        Administración
                    </p>
                    <h2 className="text-2xl font-semibold">Editar rol</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        {role.name}
                    </p>
                </div>
                <AdminNav active="roles" />
                <RoleForm permissions={permissions} role={role} />
            </div>
        </AppLayout>
    );
}
