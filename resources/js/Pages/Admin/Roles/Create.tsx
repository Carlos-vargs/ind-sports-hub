import AdminNav from '@/components/admin/admin-nav';
import { type PermissionOption } from '@/components/admin/permission-matrix';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import RoleForm from './Partials/RoleForm';

export default function Create({
    permissions,
}: {
    permissions: PermissionOption[];
}) {
    return (
        <AppLayout title="Nuevo rol">
            <Head title="Nuevo rol" />
            <div className="mx-auto w-full max-w-6xl space-y-6">
                <div>
                    <p className="text-muted-foreground text-sm">
                        Administración
                    </p>
                    <h2 className="text-2xl font-semibold">Nuevo rol</h2>
                </div>
                <AdminNav active="roles" />
                <RoleForm permissions={permissions} />
            </div>
        </AppLayout>
    );
}
