import AdminNav from '@/components/admin/admin-nav';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import UserForm, { type UserFormOptions } from './Partials/UserForm';

export default function Create(options: UserFormOptions) {
    return (
        <AppLayout title="Nuevo usuario">
            <Head title="Nuevo usuario" />
            <div className="mx-auto w-full max-w-6xl space-y-6">
                <div>
                    <p className="text-muted-foreground text-sm">
                        Administración
                    </p>
                    <h2 className="text-2xl font-semibold">Nuevo usuario</h2>
                </div>
                <AdminNav active="users" />
                <UserForm options={options} />
            </div>
        </AppLayout>
    );
}
