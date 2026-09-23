import AdminNav from '@/components/admin/admin-nav';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import UserForm, {
    type EditableUser,
    type UserFormOptions,
} from './Partials/UserForm';

export default function Edit({
    user,
    ...options
}: UserFormOptions & { user: EditableUser }) {
    return (
        <AppLayout title="Editar usuario">
            <Head title="Editar usuario" />
            <div className="mx-auto w-full max-w-6xl space-y-6">
                <div>
                    <p className="text-muted-foreground text-sm">
                        Administración
                    </p>
                    <h2 className="text-2xl font-semibold">Editar usuario</h2>
                    <p className="text-muted-foreground mt-1 text-sm">
                        {user.email}
                    </p>
                </div>
                <AdminNav active="users" />
                <UserForm options={options} user={user} />
            </div>
        </AppLayout>
    );
}
