import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export type PermissionOption = { id: number; name: string };

const groupLabels: Record<string, string> = {
    users: 'Usuarios',
    roles: 'Roles y permisos',
    federations: 'Federaciones',
    athletes: 'Atletas',
};

const actionLabels: Record<string, string> = {
    view: 'Consultar',
    create: 'Crear',
    update: 'Editar',
    delete: 'Eliminar',
    assign: 'Asignar',
    manage: 'Administrar',
};

export function permissionLabel(name: string): string {
    const action = name.split('.').at(-1) ?? name;
    return actionLabels[action] ?? name;
}

export default function PermissionMatrix({
    permissions,
    selectedIds,
    onChange,
}: {
    permissions: PermissionOption[];
    selectedIds: number[];
    onChange: (ids: number[]) => void;
}) {
    const groups = permissions.reduce<Record<string, PermissionOption[]>>(
        (result, permission) => {
            const group = permission.name.split('.')[0];
            result[group] = [...(result[group] ?? []), permission];

            return result;
        },
        {},
    );

    return (
        <div className="divide-y rounded-lg border">
            {Object.entries(groups).map(([group, options]) => (
                <div
                    key={group}
                    className="grid gap-3 p-4 sm:grid-cols-[11rem_1fr]"
                >
                    <div>
                        <p className="font-medium">
                            {groupLabels[group] ?? group}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {options?.length ?? 0} permisos
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {options?.map((permission) => {
                            const checked = selectedIds.includes(permission.id);

                            return (
                                <Label
                                    key={permission.id}
                                    htmlFor={`permission-${permission.id}`}
                                    className="flex cursor-pointer items-center gap-2 font-normal"
                                >
                                    <Checkbox
                                        id={`permission-${permission.id}`}
                                        checked={checked}
                                        onCheckedChange={(value) =>
                                            onChange(
                                                value
                                                    ? [
                                                          ...selectedIds,
                                                          permission.id,
                                                      ]
                                                    : selectedIds.filter(
                                                          (id) =>
                                                              id !==
                                                              permission.id,
                                                      ),
                                            )
                                        }
                                    />
                                    <span>
                                        {permissionLabel(permission.name)}
                                    </span>
                                </Label>
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}
