<?php

namespace App\Support;

use Illuminate\Support\Collection;
use Spatie\Permission\Models\Permission;

final class PermissionCatalog
{
    /**
     * @var array<int, array{
     *     name: string,
     *     label: string,
     *     description: string,
     *     group: string,
     *     group_label: string,
     *     group_description: string
     * }>
     */
    private const PERMISSIONS = [
        [
            'name' => 'roles.manage',
            'label' => 'Administrar roles',
            'description' => 'Crear roles y definir las capacidades que heredan sus usuarios.',
            'group' => 'roles',
            'group_label' => 'Roles y permisos',
            'group_description' => 'Gobierno de accesos y capacidades del sistema.',
        ],
        [
            'name' => 'users.view',
            'label' => 'Consultar usuarios',
            'description' => 'Ver el directorio de cuentas y sus accesos asignados.',
            'group' => 'users',
            'group_label' => 'Usuarios',
            'group_description' => 'Administración de cuentas institucionales.',
        ],
        [
            'name' => 'users.create',
            'label' => 'Crear usuarios',
            'description' => 'Registrar nuevas cuentas y configurar su acceso inicial.',
            'group' => 'users',
            'group_label' => 'Usuarios',
            'group_description' => 'Administración de cuentas institucionales.',
        ],
        [
            'name' => 'users.update',
            'label' => 'Editar usuarios',
            'description' => 'Modificar perfiles, roles, permisos directos y federaciones asignadas.',
            'group' => 'users',
            'group_label' => 'Usuarios',
            'group_description' => 'Administración de cuentas institucionales.',
        ],
        [
            'name' => 'federations.view',
            'label' => 'Consultar federaciones',
            'description' => 'Acceder al catálogo y a los perfiles federativos.',
            'group' => 'federations',
            'group_label' => 'Federaciones',
            'group_description' => 'Información institucional y asignación federativa.',
        ],
        [
            'name' => 'federations.create',
            'label' => 'Crear federaciones',
            'description' => 'Registrar nuevas organizaciones deportivas.',
            'group' => 'federations',
            'group_label' => 'Federaciones',
            'group_description' => 'Información institucional y asignación federativa.',
        ],
        [
            'name' => 'federations.update',
            'label' => 'Editar federaciones',
            'description' => 'Actualizar información, medios y presencia digital de una federación.',
            'group' => 'federations',
            'group_label' => 'Federaciones',
            'group_description' => 'Información institucional y asignación federativa.',
        ],
        [
            'name' => 'federations.assign',
            'label' => 'Asignar federaciones',
            'description' => 'Relacionar cuentas de usuario con una o varias federaciones.',
            'group' => 'federations',
            'group_label' => 'Federaciones',
            'group_description' => 'Información institucional y asignación federativa.',
        ],
        [
            'name' => 'athletes.view',
            'label' => 'Consultar atletas',
            'description' => 'Ver atletas dentro de las federaciones autorizadas.',
            'group' => 'athletes',
            'group_label' => 'Atletas',
            'group_description' => 'Registro y mantenimiento de atletas federados.',
        ],
        [
            'name' => 'athletes.create',
            'label' => 'Crear atletas',
            'description' => 'Incorporar atletas a una federación.',
            'group' => 'athletes',
            'group_label' => 'Atletas',
            'group_description' => 'Registro y mantenimiento de atletas federados.',
        ],
        [
            'name' => 'athletes.update',
            'label' => 'Editar atletas',
            'description' => 'Actualizar la información deportiva de atletas existentes.',
            'group' => 'athletes',
            'group_label' => 'Atletas',
            'group_description' => 'Registro y mantenimiento de atletas federados.',
        ],
        [
            'name' => 'competitions.view',
            'label' => 'Consultar competencias',
            'description' => 'Consultar el calendario y la información de competencias.',
            'group' => 'competitions',
            'group_label' => 'Calendario y competencias',
            'group_description' => 'Planificación y seguimiento de competencias deportivas.',
        ],
        [
            'name' => 'competitions.create',
            'label' => 'Crear competencias',
            'description' => 'Registrar competencias y su planificación inicial.',
            'group' => 'competitions',
            'group_label' => 'Calendario y competencias',
            'group_description' => 'Planificación y seguimiento de competencias deportivas.',
        ],
        [
            'name' => 'competitions.update',
            'label' => 'Editar competencias',
            'description' => 'Actualizar planificación, resultados y documentación de competencias.',
            'group' => 'competitions',
            'group_label' => 'Calendario y competencias',
            'group_description' => 'Planificación y seguimiento de competencias deportivas.',
        ],
    ];

    /** @return array<int, string> */
    public static function names(): array
    {
        return array_column(self::PERMISSIONS, 'name');
    }

    /**
     * @param  Collection<int, Permission>  $permissions
     * @return Collection<int, array<string, int|string>>
     */
    public static function options(Collection $permissions): Collection
    {
        $permissionsByName = $permissions->keyBy('name');

        return collect(self::PERMISSIONS)
            ->map(function (array $definition) use ($permissionsByName): ?array {
                $permission = $permissionsByName->get($definition['name']);

                if (! $permission) {
                    return null;
                }

                return [
                    'id' => $permission->id,
                    ...$definition,
                ];
            })
            ->filter()
            ->values();
    }
}
