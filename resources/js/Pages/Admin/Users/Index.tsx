import AdminNav from '@/components/admin/admin-nav';
import {
    ListPagination,
    type AdminPage,
} from '@/components/admin/list-pagination';
import { UserAccountActions } from '@/components/admin/user-account-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FilterActions } from '@/components/ui/filter-actions';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { SummaryCard, SummaryCards } from '@/components/ui/summary-cards';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import roles from '@/routes/admin/roles';
import users from '@/routes/admin/users';
import { type PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    Pencil,
    Plus,
    ShieldCheck,
    UserCheck,
    UserLock,
    UserRoundX,
    Users,
} from 'lucide-react';
import { useState } from 'react';

type UserRow = {
    id: number;
    name: string;
    email: string;
    department: string | null;
    blocked_at: string | null;
    roles: string[];
    direct_permissions_count: number;
};

type Filters = {
    q?: string;
    state?: string;
    role_id?: number;
    federation_id?: number;
};

export default function Index({
    users: page,
    filters,
    counts,
    roles: roleOptions,
    federations,
}: {
    users: AdminPage<UserRow>;
    filters: Filters;
    counts: {
        total: number;
        enabled: number;
        blocked: number;
        without_role: number;
    };
    roles: { id: number; name: string }[];
    federations: { id: number; name: string }[];
}) {
    const { user: currentUser, permissions } = usePage<PageProps>().props.auth;
    const [draft, setDraft] = useState({
        q: filters.q ?? '',
        state: filters.state || 'all',
        role_id: String(filters.role_id || 'all'),
        federation_id: String(filters.federation_id || 'all'),
    });
    const [loading, setLoading] = useState(false);
    const hasFilters = Object.values(filters).some(Boolean);
    const rows = page.data;
    const visit = (clear = false) =>
        router.get(
            users.index.url(),
            clear
                ? {}
                : {
                      q: draft.q || undefined,
                      state: draft.state === 'all' ? undefined : draft.state,
                      role_id:
                          draft.role_id === 'all' ? undefined : draft.role_id,
                      federation_id:
                          draft.federation_id === 'all'
                              ? undefined
                              : draft.federation_id,
                  },
            {
                preserveScroll: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );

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
                <section aria-label="Resumen de usuarios" aria-busy={loading}>
                    <SummaryCards>
                        {[
                            {
                                title: 'Total de usuarios',
                                value: counts.total,
                                icon: Users,
                                tone: 'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
                                secondary: hasFilters
                                    ? 'Según los filtros aplicados'
                                    : 'Cuentas registradas',
                            },
                            {
                                title: 'Habilitados',
                                value: counts.enabled,
                                icon: UserCheck,
                                tone: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
                                secondary: 'Cuentas sin bloqueo',
                            },
                            {
                                title: 'Bloqueados',
                                value: counts.blocked,
                                icon: UserLock,
                                tone: 'bg-red-100 text-red-900 dark:bg-red-200 dark:text-red-950',
                                secondary: 'Acceso congelado',
                            },
                            {
                                title: 'Sin rol',
                                value: counts.without_role,
                                icon: UserRoundX,
                                tone: 'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
                                secondary: 'Pueden tener permisos directos',
                            },
                        ].map((card) => (
                            <SummaryCard
                                key={card.title}
                                {...card}
                                value={formatCount(card.value)}
                                secondary={
                                    <p className="text-xs">{card.secondary}</p>
                                }
                            />
                        ))}
                    </SummaryCards>
                </section>
                <Card className="dark:bg-card bg-white shadow-none">
                    <CardContent>
                        <form
                            noValidate
                            onSubmit={(event) => {
                                event.preventDefault();
                                visit();
                            }}
                            className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-5"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="user-search">
                                    Nombre o correo
                                </Label>
                                <Input
                                    id="user-search"
                                    value={draft.q}
                                    maxLength={255}
                                    disabled={loading}
                                    onChange={(event) =>
                                        setDraft({
                                            ...draft,
                                            q: event.target.value,
                                        })
                                    }
                                />
                            </div>
                            {[
                                {
                                    key: 'state' as const,
                                    label: 'Estado',
                                    options: [
                                        { id: 'enabled', name: 'Habilitados' },
                                        { id: 'blocked', name: 'Bloqueados' },
                                    ],
                                },
                                {
                                    key: 'role_id' as const,
                                    label: 'Rol',
                                    options: roleOptions,
                                },
                                {
                                    key: 'federation_id' as const,
                                    label: 'Federación',
                                    options: federations,
                                },
                            ].map(({ key, label, options }) => (
                                <div key={key} className="min-w-0 space-y-2">
                                    <Label htmlFor={`user-${key}`}>
                                        {label}
                                    </Label>
                                    <Select
                                        value={draft[key]}
                                        disabled={loading}
                                        onValueChange={(value) =>
                                            setDraft({ ...draft, [key]: value })
                                        }
                                    >
                                        <SelectTrigger
                                            id={`user-${key}`}
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">
                                                Todos
                                            </SelectItem>
                                            {options.map((option) => (
                                                <SelectItem
                                                    key={option.id}
                                                    value={String(option.id)}
                                                >
                                                    {option.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            ))}
                            <FilterActions>
                                <div className="flex flex-wrap gap-2">
                                    <Button disabled={loading}>
                                        Consultar
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={loading}
                                        onClick={() => visit(true)}
                                    >
                                        Limpiar
                                    </Button>
                                </div>
                            </FilterActions>
                        </form>
                    </CardContent>
                </Card>
                <TooltipProvider>
                    <section
                        aria-label="Listado de usuarios"
                        aria-busy={loading}
                        className="bg-card overflow-hidden rounded-lg border"
                    >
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
                                    <Badge
                                        variant={
                                            user.blocked_at
                                                ? 'danger'
                                                : 'success'
                                        }
                                    >
                                        {user.blocked_at
                                            ? 'Bloqueado'
                                            : 'Habilitado'}
                                    </Badge>
                                    {user.roles.length ? (
                                        user.roles.map((role) => (
                                            <Badge
                                                key={role}
                                                variant="secondary"
                                            >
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
                                <div className="flex flex-wrap items-center gap-2">
                                    {permissions.updateUsers ? (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    variant="outline"
                                                    size="icon-sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={users.edit.url(
                                                            user.id,
                                                        )}
                                                        aria-label="Editar usuario"
                                                    >
                                                        <Pencil aria-hidden="true" />
                                                    </Link>
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                Editar usuario
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : null}
                                    {permissions.blockUsers && (
                                        <UserAccountActions
                                            user={user}
                                            ownAccount={
                                                user.id === currentUser.id
                                            }
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                        {!rows.length ? (
                            <p className="text-muted-foreground p-8 text-center text-sm">
                                {hasFilters
                                    ? 'No hay usuarios que coincidan. Prueba otros filtros o limpia la búsqueda.'
                                    : 'No hay usuarios registrados.'}
                            </p>
                        ) : null}
                    </section>
                </TooltipProvider>
                <ListPagination page={page} label="usuarios" />
            </div>
        </AppLayout>
    );
}
