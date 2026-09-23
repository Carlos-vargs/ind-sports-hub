import { Button } from '@/components/ui/button';
import roles from '@/routes/admin/roles';
import users from '@/routes/admin/users';
import { type PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ShieldCheck, Users } from 'lucide-react';

export default function AdminNav({ active }: { active: 'users' | 'roles' }) {
    const permissions = usePage<PageProps>().props.auth.permissions;

    return (
        <div className="flex items-center gap-1 border-b">
            {permissions.viewUsers ? (
                <Button
                    variant={active === 'users' ? 'secondary' : 'ghost'}
                    className="rounded-b-none"
                    asChild
                >
                    <Link href={users.index.url()}>
                        <Users />
                        Usuarios
                    </Link>
                </Button>
            ) : null}
            {permissions.manageRoles ? (
                <Button
                    variant={active === 'roles' ? 'secondary' : 'ghost'}
                    className="rounded-b-none"
                    asChild
                >
                    <Link href={roles.index.url()}>
                        <ShieldCheck />
                        Roles y permisos
                    </Link>
                </Button>
            ) : null}
        </div>
    );
}
