<?php

namespace App\Http\Requests\Concerns;

use App\Models\SportsDocument;
use App\Support\DateLimits;

trait ValidatesSportsRecords
{
    protected function documentRules(array $types): array
    {
        $rules = ['documents' => ['sometimes', 'array:'.implode(',', array_keys($types))]];
        foreach ($types as $type => $label) {
            $rules['documents.'.$type] = ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'extensions:pdf,jpg,jpeg,png,webp', 'max:10240'];
        }

        return $rules;
    }

    protected function reportRules(array $counts, array $texts): array
    {
        $fields = [...$counts, ...$texts];
        $rules = [
            'report' => ['sometimes', 'nullable', 'array:year,'.implode(',', $fields)],
            'report.year' => ['nullable', 'required_with:'.implode(',', array_map(fn ($f) => 'report.'.$f, $fields)), 'integer', DateLimits::yearRule('history', $this->route('athlete')?->performances()->where('year', (int) $this->input('report.year'))->value('year'))],
        ];
        foreach ($counts as $field) {
            $rules['report.'.$field] = ['nullable', 'integer', 'min:0', 'max:2147483647'];
        }
        foreach ($texts as $field) {
            $rules['report.'.$field] = ['nullable', 'string', 'max:'.(in_array($field, ['national_ranking', 'international_ranking']) ? '255' : '5000')];
        }

        return $rules;
    }

    public function attributes(): array
    {
        $labels = [
            'name' => 'nombre oficial', 'acronym' => 'siglas', 'headquarters' => 'sede', 'description' => 'descripción',
            'first_name' => 'nombres', 'last_name' => 'apellidos', 'discipline' => 'disciplina', 'category' => 'categoría',
            'status' => 'estado', 'age' => 'edad registrada', 'department' => 'departamento', 'identity_number' => 'número de cédula', 'identification_type' => 'tipo de identificación',
            'academy' => 'academia', 'has_passport' => 'disponibilidad de pasaporte', 'from_school_sport' => 'procedencia del deporte escolar',
            'is_olympic' => 'condición olímpica', 'report.year' => 'año del registro',
            'title' => 'nombre de la competencia', 'scheduled_on' => 'fecha', 'federation_id' => 'federación',
            'scope' => 'alcance territorial', 'types' => 'tipos de competencia', 'planning_notes' => 'notas', 'change_reason' => 'motivo del cambio',
            'results' => 'resultados', 'attendance' => 'público asistente', 'executed_amount' => 'monto ejecutado informado', 'referee_payment' => 'pago de árbitros informado',
        ];
        foreach ([...SportsDocument::FEDERATION_TYPES, ...SportsDocument::ATHLETE_TYPES, ...SportsDocument::COMPETITION_TYPES] as $type => $label) {
            $labels['documents.'.$type] = $label;
        }
        foreach ([
            'national_teams_count' => 'selecciones nacionales', 'reported_athletes_count' => 'atletas reportados',
            'national_events_count' => 'eventos nacionales', 'international_events_count' => 'eventos internacionales',
            'registered_associations_count' => 'asociaciones deportivas registradas', 'annual_trainings_count' => 'capacitaciones realizadas',
            'high_performance_athletes_count' => 'atletas de alto rendimiento', 'categories' => 'categorías',
            'medals' => 'medallas', 'achievements' => 'logros deportivos', 'budget' => 'presupuesto informado',
            'national_ranking' => 'ranking nacional', 'international_ranking' => 'ranking internacional',
        ] as $field => $label) {
            $labels['report.'.$field] = $label;
        }

        return $labels;
    }

    public function messages(): array
    {
        return [
            'report.year.required_with' => 'Indica el año al registrar información deportiva.',
            'documents.array' => 'El tipo de documento no está admitido.',
            'documents.*.file' => 'Selecciona un archivo válido para :attribute.',
            'documents.*.mimes' => 'El archivo de :attribute debe ser PDF, JPG, PNG o WEBP.',
            'documents.*.extensions' => 'La extensión del archivo de :attribute debe ser PDF, JPG, PNG o WEBP.',
            'documents.*.max' => 'El archivo de :attribute debe pesar como máximo 10 MB.',
            'documents.photograph.image' => 'Selecciona una fotografía JPG, PNG o WEBP.',
            'documents.photograph.mimes' => 'Selecciona una fotografía JPG, PNG o WEBP.',
            'documents.photograph.extensions' => 'Selecciona una fotografía JPG, PNG o WEBP.',
            'date_format' => 'Introduce una fecha válida en :attribute.',
            'exists' => 'La selección de :attribute no existe.',
            'missing' => 'El campo :attribute no se admite en el formulario de actividades.',
            'required' => 'El campo :attribute es obligatorio.',
            'integer' => 'El campo :attribute debe ser un número entero.',
            'boolean' => 'Selecciona sí, no o sin registrar en :attribute.',
            'string' => 'El campo :attribute debe contener texto.',
            'between.numeric' => 'El campo :attribute debe estar entre :min y :max.',
            'min.numeric' => 'El campo :attribute debe ser como mínimo :min.',
            'max.string' => 'El campo :attribute admite como máximo :max caracteres.',
        ];
    }
}
