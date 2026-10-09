import AdminNav from '@/components/admin/admin-nav';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import roles from '@/routes/admin/roles';
import { Head, Link } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';

type RoleRow = {
    id: number;
    name: string;
    users_count: number;
    permissions_count: number;
};

export default function Index({ roles: rows }: { roles: RoleRow[] }) {
    return (
        <AppLayout title="Roles y permisos">
            <Head title="Roles y permisos" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-muted-foreground text-sm">
                            Administración
                        </p>
                        <h2 className="text-2xl font-semibold">
                            Roles y permisos
                        </h2>
                        <p className="text-muted-foreground mt-1 text-sm">
                            Crea roles y relaciona sus permisos.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={roles.create.url()}>
                            <Plus />
                            Nuevo rol
                        </Link>
                    </Button>
                </div>
                <AdminNav active="roles" />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {rows.map((role) => (
                        <div key={role.id} className="rounded-lg border p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-medium">{role.name}</h3>
                                    <div className="mt-2 flex gap-2">
                                        <Badge variant="secondary">
                                            {formatCount(role.users_count)}{' '}
                                            usuarios
                                        </Badge>
                                        <Badge variant="outline">
                                            {formatCount(
                                                role.permissions_count,
                                            )}{' '}
                                            permisos
                                        </Badge>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={`Editar ${role.name}`}
                                    asChild
                                >
                                    <Link href={roles.edit.url(role.id)}>
                                        <Pencil />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
