import AdminNav from '@/components/admin/admin-nav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import roles from '@/routes/admin/roles';
import users from '@/routes/admin/users';
import { type PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Pencil, Plus, ShieldCheck } from 'lucide-react';

type UserRow = {
    id: number;
    name: string;
    email: string;
    department: string | null;
    roles: string[];
    direct_permissions_count: number;
};

export default function Index({ users: rows }: { users: UserRow[] }) {
    const permissions = usePage<PageProps>().props.auth.permissions;

    return (
        <AppLayout title="Usuarios y permisos">
            <Head title="Usuarios y permisos" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm">
                            Administración
                        </p>
                        <h2 className="text-2xl font-semibold">
                            Usuarios y permisos
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Gestiona cuentas y su acceso institucional.
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {permissions.manageRoles ? (
                            <Button variant="outline" asChild>
                                <Link href={roles.index.url()}>
                                    <ShieldCheck />
                                    Roles
                                </Link>
                            </Button>
                        ) : null}
                        {permissions.createUsers ? (
                            <Button asChild>
                                <Link href={users.create.url()}>
                                    <Plus />
                                    Nuevo usuario
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                </div>
                <AdminNav active="users" />
                <div className="overflow-hidden rounded-lg border">
                    {rows.map((user) => (
                        <div
                            key={user.id}
                            className="grid gap-3 border-b p-4 last:border-b-0 md:grid-cols-[1.4fr_1fr_auto] md:items-center"
                        >
                            <div className="min-w-0">
                                <p className="truncate font-medium">
                                    {user.name}
                                </p>
                                <p className="text-muted-foreground truncate text-sm">
                                    {user.email}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {user.roles.length ? (
                                    user.roles.map((role) => (
                                        <Badge key={role} variant="secondary">
                                            {role}
                                        </Badge>
                                    ))
                                ) : (
                                    <span className="text-muted-foreground text-sm">
                                        Sin rol
                                    </span>
                                )}
                                {user.direct_permissions_count ? (
                                    <Badge variant="outline">
                                        {formatCount(
                                            user.direct_permissions_count,
                                        )}{' '}
                                        directos
                                    </Badge>
                                ) : null}
                            </div>
                            {permissions.updateUsers ? (
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={users.edit.url(user.id)}>
                                        <Pencil />
                                        Editar
                                    </Link>
                                </Button>
                            ) : null}
                        </div>
                    ))}
                    {!rows.length ? (
                        <p className="text-muted-foreground p-8 text-center text-sm">
                            No hay usuarios registrados.
                        </p>
                    ) : null}
                </div>
            </div>
        </AppLayout>
    );
}
