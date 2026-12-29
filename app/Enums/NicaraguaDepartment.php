<?php

namespace App\Enums;

enum NicaraguaDepartment: string
{
    case Boaco = 'Boaco';
    case Carazo = 'Carazo';
    case Chinandega = 'Chinandega';
    case Chontales = 'Chontales';
    case Esteli = 'Estelí';
    case Granada = 'Granada';
    case Jinotega = 'Jinotega';
    case Leon = 'León';
    case Madriz = 'Madriz';
    case Managua = 'Managua';
    case Masaya = 'Masaya';
    case Matagalpa = 'Matagalpa';
    case NuevaSegovia = 'Nueva Segovia';
    case RioSanJuan = 'Río San Juan';
    case Rivas = 'Rivas';
    case CostaCaribeNorte = 'Región Autónoma de la Costa Caribe Norte';
    case CostaCaribeSur = 'Región Autónoma de la Costa Caribe Sur';

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $department): array => [
                'value' => $department->value,
                'label' => $department->value,
            ],
            self::cases(),
        );
    }
}
