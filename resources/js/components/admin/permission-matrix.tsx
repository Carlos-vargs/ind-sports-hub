import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export type PermissionOption = {
    id: number;
    name: string;
    label: string;
    description: string;
    group: string;
    group_label: string;
    group_description: string;
};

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
            const group = permission.group;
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
                            {options?.[0]?.group_label ?? group}
                        </p>
                        <p className="text-muted-foreground text-xs">
                            {options?.[0]?.group_description}
                        </p>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {options?.map((permission) => {
                            const checked = selectedIds.includes(permission.id);

                            return (
                                <Label
                                    key={permission.id}
                                    htmlFor={`permission-${permission.id}`}
                                    className="flex cursor-pointer items-start gap-2 font-normal"
                                >
                                    <Checkbox
                                        id={`permission-${permission.id}`}
                                        checked={checked}
                                        onCheckedChange={(value) =>
                                            onChange(
                                                value === true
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
                                    <span className="grid gap-0.5">
                                        <span>{permission.label}</span>
                                        <span className="text-muted-foreground text-xs leading-snug">
                                            {permission.description}
                                        </span>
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
