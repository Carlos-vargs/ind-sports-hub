<?php

namespace App\Support;

final class RoleCatalog
{
    /** Technical access profiles; institutional titles still require validation. */
    public static function permissions(): array
    {
        $sports = ['federations.view', 'athletes.view', 'athletes.create', 'athletes.update', 'competitions.view', 'competitions.create', 'competitions.update', 'sports-history.import'];
        $institutional = ['federations.view', 'federations.access-all', 'competitions.view', 'reports.view-all'];

        return [
            'Administrador' => PermissionCatalog::names(),
            'Encargado de federación' => [...$sports, 'federations.update', 'budget.view', 'budget.accept'],
            'Moderador de federación' => $sports,
            'Responsable financiero IND' => [...$institutional, 'competitions.documents.view', 'budget.view-all', 'budget.create', 'budget.cancel'],
            'Planificación IND' => [...$institutional, 'athletes.view', 'competitions.create', 'competitions.update', 'budget.view-all'],
            'Codirección IND' => [...$institutional, 'athletes.view', 'budget.view-all'],
        ];
    }
}
