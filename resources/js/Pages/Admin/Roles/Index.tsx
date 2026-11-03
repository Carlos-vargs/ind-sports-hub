import AdminNav from '@/components/admin/admin-nav';
import {
    ListPagination,
    type AdminPage,
} from '@/components/admin/list-pagination';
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
import AppLayout from '@/layouts/app-layout';
import { formatCount } from '@/lib/display-number';
import roles from '@/routes/admin/roles';
import { Head, Link, router } from '@inertiajs/react';
import {
    KeyRound,
    Pencil,
    Plus,
    Shield,
    ShieldCheck,
    ShieldOff,
} from 'lucide-react';
import { useState } from 'react';

type RoleRow = {
    id: number;
    name: string;
    users_count: number;
    permissions_count: number;
};

export default function Index({
    roles: page,
    filters,
    counts,
    permissions,
}: {
    roles: AdminPage<RoleRow>;
    filters: { q?: string; assignment?: string; permission_id?: number };
    counts: {
        total: number;
        assigned: number;
        unassigned: number;
        permissions: number;
    };
    permissions: { id: number; name: string; label: string }[];
}) {
    const rows = page.data;
    const [draft, setDraft] = useState({
        q: filters.q ?? '',
        assignment: filters.assignment || 'all',
        permission_id: String(filters.permission_id || 'all'),
    });
    const [loading, setLoading] = useState(false);
    const hasFilters = Object.values(filters).some(Boolean);
    const visit = (clear = false) =>
        router.get(
            roles.index.url(),
            clear
                ? {}
                : {
                      q: draft.q || undefined,
                      assignment:
                          draft.assignment === 'all'
                              ? undefined
                              : draft.assignment,
                      permission_id:
                          draft.permission_id === 'all'
                              ? undefined
                              : draft.permission_id,
                  },
            {
                preserveScroll: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    return (
        <AppLayout title="Roles y permisos">
            <Head title="Roles y permisos" />
            <div className="mx-auto w-full max-w-7xl space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
                <section aria-label="Resumen de roles" aria-busy={loading}>
                    <SummaryCards>
                        {[
                            {
                                title: 'Total de roles',
                                value: counts.total,
                                icon: Shield,
                                tone: 'bg-blue-100 text-blue-900 dark:bg-blue-200 dark:text-blue-950',
                                secondary: hasFilters
                                    ? 'Según los filtros aplicados'
                                    : 'Roles registrados',
                            },
                            {
                                title: 'Con usuarios',
                                value: counts.assigned,
                                icon: ShieldCheck,
                                tone: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-200 dark:text-emerald-950',
                                secondary: 'Al menos una cuenta asignada',
                            },
                            {
                                title: 'Sin usuarios',
                                value: counts.unassigned,
                                icon: ShieldOff,
                                tone: 'bg-amber-100 text-amber-900 dark:bg-amber-200 dark:text-amber-950',
                                secondary: 'Sin cuentas asignadas',
                            },
                            {
                                title: 'Permisos disponibles',
                                value: counts.permissions,
                                icon: KeyRound,
                                tone: 'bg-violet-100 text-violet-900 dark:bg-violet-200 dark:text-violet-950',
                                secondary: 'Catálogo completo, sin filtros',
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
                            className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4"
                        >
                            <div className="space-y-2">
                                <Label htmlFor="role-search">
                                    Nombre del rol
                                </Label>
                                <Input
                                    id="role-search"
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
                            <div className="min-w-0 space-y-2">
                                <Label htmlFor="role-permission">Permiso</Label>
                                <Select
                                    value={draft.permission_id}
                                    disabled={loading}
                                    onValueChange={(value) =>
                                        setDraft({
                                            ...draft,
                                            permission_id: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="role-permission"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todos
                                        </SelectItem>
                                        {permissions.map((permission) => (
                                            <SelectItem
                                                key={permission.id}
                                                value={String(permission.id)}
                                            >
                                                {permission.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="min-w-0 space-y-2">
                                <Label htmlFor="role-assignment">
                                    Asignación
                                </Label>
                                <Select
                                    value={draft.assignment}
                                    disabled={loading}
                                    onValueChange={(value) =>
                                        setDraft({
                                            ...draft,
                                            assignment: value,
                                        })
                                    }
                                >
                                    <SelectTrigger
                                        id="role-assignment"
                                        className="w-full"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">
                                            Todos
                                        </SelectItem>
                                        <SelectItem value="assigned">
                                            Con usuarios
                                        </SelectItem>
                                        <SelectItem value="unassigned">
                                            Sin usuarios
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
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
                <section
                    aria-label="Listado de roles"
                    aria-busy={loading}
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                    {rows.map((role) => (
                        <div
                            key={role.id}
                            className="bg-card min-w-0 rounded-lg border p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="font-medium break-words">
                                        {role.name}
                                    </h3>
                                    <div className="mt-2 flex flex-wrap gap-2">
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
                    {!rows.length && (
                        <p className="text-muted-foreground col-span-full rounded-lg border border-dashed p-8 text-center text-sm">
                            {hasFilters
                                ? 'No hay roles que coincidan. Prueba otros filtros o limpia la búsqueda.'
                                : 'No hay roles registrados.'}
                        </p>
                    )}
                </section>
                <ListPagination page={page} label="roles" />
            </div>
        </AppLayout>
    );
}
