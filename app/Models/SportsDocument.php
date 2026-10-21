<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

#[Fillable(['type', 'original_name', 'path', 'mime_type', 'size', 'uploaded_by'])]
class SportsDocument extends Model
{
    public const FEDERATION_TYPES = [
        'legal_personality' => 'Personería jurídica',
        'legal_revalidation' => 'Convalidación de personería jurídica',
        'sports_registration' => 'Registro como entidad deportiva',
        'accounting_records' => 'Registros contables',
        'administrative_records' => 'Documentación administrativa',
    ];

    public const IDENTIFICATION_TYPES = [
        'identity' => 'Cédula',
        'passport' => 'Pasaporte',
        'birth_certificate' => 'Partida de nacimiento',
    ];

    public const ATHLETE_TYPES = [
        ...self::IDENTIFICATION_TYPES,
        'federation_endorsement' => 'Aval de la federación',
    ];

    public const COMPETITION_TYPES = [
        'photograph' => 'Fotografía de la competencia',
        'payment_record' => 'Documentación de pagos',
    ];

    public function documentable(): MorphTo
    {
        return $this->morphTo();
    }
}
