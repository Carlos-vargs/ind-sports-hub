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
            'name' => 'users.block',
            'label' => 'Bloquear y reactivar cuentas',
            'description' => 'Congelar cuentas, reactivarlas y consultar el historial de bloqueos.',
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
        ['name' => 'federations.access-all', 'label' => 'Acceso institucional a todas las federaciones', 'description' => 'Amplía el alcance de los permisos deportivos a todas las federaciones; no concede acciones por sí solo.', 'group' => 'federations', 'group_label' => 'Federaciones', 'group_description' => 'Información institucional y asignación federativa.'],
        ['name' => 'competitions.documents.view', 'label' => 'Consultar documentos de competencias', 'description' => 'Consultar y descargar evidencias sin editar la competencia.', 'group' => 'competitions', 'group_label' => 'Calendario y competencias', 'group_description' => 'Planificación y seguimiento de competencias deportivas.'],
        ['name' => 'sports-history.import-all', 'label' => 'Importar historial IND', 'description' => 'Importar historial de todas las federaciones con permiso de importación.', 'group' => 'sports-history', 'group_label' => 'Historial deportivo', 'group_description' => 'Historial deportivo.'],
        ['name' => 'reports.view-all', 'label' => 'Consultar informes IND', 'description' => 'Consultar informes anuales de todas las federaciones.', 'group' => 'reports', 'group_label' => 'Informes anuales', 'group_description' => 'Consolidación deportiva.'],
        ['name' => 'sports-history.import', 'label' => 'Importar historial deportivo', 'description' => 'Carga y confirmación de historial Excel.', 'group' => 'sports-history', 'group_label' => 'Historial deportivo', 'group_description' => 'Historial deportivo.'],
        ['name' => 'budget.view', 'label' => 'Consultar asignaciones propias', 'description' => 'Ver movimientos de las federaciones asignadas.', 'group' => 'budget', 'group_label' => 'Asignaciones presupuestarias', 'group_description' => 'Asignaciones presupuestarias.'],
        ['name' => 'budget.view-all', 'label' => 'Consultar asignaciones IND', 'description' => 'Consultar movimientos de todas las federaciones.', 'group' => 'budget', 'group_label' => 'Asignaciones presupuestarias', 'group_description' => 'Asignaciones presupuestarias.'],
        ['name' => 'budget.create', 'label' => 'Crear asignaciones IND', 'description' => 'Registrar un movimiento destinado a una federación.', 'group' => 'budget', 'group_label' => 'Asignaciones presupuestarias', 'group_description' => 'Asignaciones presupuestarias.'],
        ['name' => 'budget.accept', 'label' => 'Aceptar asignaciones propias', 'description' => 'Aceptar movimientos de federaciones asignadas.', 'group' => 'budget', 'group_label' => 'Asignaciones presupuestarias', 'group_description' => 'Asignaciones presupuestarias.'],
        ['name' => 'budget.cancel', 'label' => 'Cancelar asignaciones IND', 'description' => 'Cancelar movimientos con una observación de auditoría.', 'group' => 'budget', 'group_label' => 'Asignaciones presupuestarias', 'group_description' => 'Asignaciones presupuestarias.'],
        ['name' => 'competition-expenses.view', 'label' => 'Consultar gastos de eventos', 'description' => 'Consultar conceptos, monedas y ejecución dentro del alcance autorizado.', 'group' => 'competitions', 'group_label' => 'Calendario y competencias', 'group_description' => 'Planificación y seguimiento deportivo.'],
        ['name' => 'competition-expenses.manage', 'label' => 'Registrar gastos de eventos', 'description' => 'Registrar y corregir gastos y los importes legados del calendario.', 'group' => 'competitions', 'group_label' => 'Calendario y competencias', 'group_description' => 'Planificación y seguimiento deportivo.'],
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
