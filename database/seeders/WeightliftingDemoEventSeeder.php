<?php

namespace Database\Seeders;

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\CompetitionChange;
use App\Models\CompetitionEntry;
use App\Models\CompetitionEntryMember;
use App\Models\CompetitionExpense;
use App\Models\CompetitionParticipant;
use App\Models\CompetitionResult;
use App\Models\CompetitionTrial;
use App\Models\Federation;
use App\Models\FederationPerson;
use App\Models\FederationSourceRecord;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class WeightliftingDemoEventSeeder extends Seeder
{
    public const SOURCE = 'weightlifting-demo-event-2026';

    private const NOTE = 'DEMOSTRACIÓN: datos simulados para revisión local; no acreditan resultados ni gastos reales.';

    private const ATHLETES = [
        1 => ['category' => '60-kg-male', 'snatch' => [70, 75, 78], 'jerk' => [90, 95, 98]],
        2 => ['category' => '70-kg-male', 'snatch' => [85, 90, 93], 'jerk' => [110, 115, 118]],
        6 => ['category' => '69-kg-female', 'snatch' => [55, 60, 63], 'jerk' => [70, 75, 78]],
        8 => ['category' => '69-kg-female', 'snatch' => [50, 55, 58], 'jerk' => [65, 70, 73]],
        9 => ['category' => '53-kg-female', 'snatch' => [40, 45, 48], 'jerk' => [55, 60, 63]],
    ];

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('La demostración solo puede cargarse en local/testing.');
        }
        $event = DB::transaction(function () {
            $federation = $this->reference('pesas', Federation::class);
            Federation::whereKey($federation->id)->lockForUpdate()->firstOrFail();
            $athletes = [];
            $categories = [];
            foreach (self::ATHLETES as $number => $config) {
                $athlete = $this->reference('pesas-athlete-'.$number, Athlete::class);
                $category = $this->reference('pesas-category-'.$config['category'], SportsCategory::class);
                if ($athlete->federation_id !== $federation->id || $category->federation_id !== $federation->id) {
                    throw new RuntimeException('Atleta o categoría fuera de FEDELEPNI.');
                }
                $athletes[$number] = $athlete;
                $categories[$config['category']] = $category;
            }
            $existing = FederationSourceRecord::where('source', self::SOURCE)->get();
            if ($existing->isNotEmpty()) {
                if ($existing->count() !== 119) {
                    throw new RuntimeException('La demostración está incompleta; requiere conciliación sin sobrescribir datos.');
                }
                foreach ($existing as $record) {
                    if (! in_array($record->model_type, $this->demoModels(), true) || ! $record->model_type::find($record->model_id)) {
                        throw new RuntimeException('Falta un registro de la demostración; requiere conciliación.');
                    }
                }
                $reference = $existing->firstWhere('external_key', 'event');
                $event = Competition::findOrFail($reference->model_id);
                if ($event->federation_id !== $federation->id) {
                    throw new RuntimeException('La demostración no pertenece a la federación de origen.');
                }
                $this->command?->info('Demostración existente: 119 referencias omitidas; cambios manuales conservados.');

                return $event;
            }
            $event = $this->record('event', Competition::class, [
                'is_simulated' => true, 'federation_id' => $federation->id, 'title' => 'DEMOSTRACIÓN · Copa de Pesas 2026',
                'scheduled_on' => '2026-09-26', 'ends_on' => '2026-09-26', 'calendar_year' => 2026,
                'date_precision' => 'exact', 'activity_kind' => 'competition', 'status' => 'planned',
                'scope' => 'national', 'types' => ['national'], 'venue' => 'Gimnasio ficticio de demostración',
                'location' => 'Managua', 'organizer' => $federation->acronym,
                'planning_notes' => self::NOTE, 'expected_athletes' => 5, 'expected_staff' => 3,
            ]);
            $event->categories()->sync(array_map(fn ($category) => $category->id, $categories));
            $this->audit($event, 'planned', 'activity-created', null, ['status' => 'planned'], '2026-09-01 09:00:00', 'Planificación simulada.');
            $trials = [];
            foreach (['snatch' => 'Arranque', 'jerk' => 'Envión', 'total' => 'Total'] as $key => $name) {
                $modality = SportsModality::firstOrCreate(['federation_id' => $federation->id, 'name' => $name]);
                $this->remember('modality-'.$key, $modality);
                foreach ($categories as $categoryKey => $category) {
                    $trials[$categoryKey][$key] = $this->record('trial-'.$categoryKey.'-'.$key, CompetitionTrial::class, [
                        'competition_id' => $event->id, 'category_id' => $category->id, 'modality_id' => $modality->id,
                        'name' => $name.' · '.$category->name.' · '.($category->sex === 'female' ? 'Femenina' : 'Masculina'), 'participation_kind' => 'individual',
                    ]);
                }
            }
            foreach ($athletes as $number => $athlete) {
                $participant = $this->record('participant-athlete-'.$number, CompetitionParticipant::class, [
                    'competition_id' => $event->id, 'athlete_id' => $athlete->id, 'name' => $athlete->first_name.' '.$athlete->last_name,
                    'affiliation' => $federation->acronym, 'role' => 'Atleta', 'status' => 'participated',
                ]);
                $config = self::ATHLETES[$number];
                $position = $number === 8 ? 2 : 1;
                // Attempt two is deliberately null; only attempts one and three contribute to the best mark.
                $best = ['snatch' => $config['snatch'][2], 'jerk' => $config['jerk'][2]];
                $best['total'] = $best['snatch'] + $best['jerk'];
                foreach (['snatch', 'jerk', 'total'] as $key) {
                    $entry = $this->record('entry-'.$number.'-'.$key, CompetitionEntry::class, [
                        'competition_trial_id' => $trials[$config['category']][$key]->id, 'name' => $participant->name,
                    ]);
                    $this->record('member-'.$number.'-'.$key, CompetitionEntryMember::class, [
                        'competition_entry_id' => $entry->id, 'competition_participant_id' => $participant->id, 'name' => $participant->name,
                    ]);
                    if ($key !== 'total') {
                        foreach ($config[$key] as $i => $mark) {
                            $this->record('result-'.$number.'-'.$key.'-attempt-'.($i + 1), CompetitionResult::class, [
                                'competition_entry_id' => $entry->id, 'phase' => 'Intentos', 'attempt' => $i + 1,
                                'mark' => $mark, 'unit' => 'kg', 'is_final' => false,
                                'notes' => self::NOTE.' '.($i === 1 ? 'Intento nulo; carga intentada, excluida de la mejor marca.' : 'Intento válido.'),
                            ]);
                        }
                    }
                    $this->record('result-'.$number.'-'.$key.'-final', CompetitionResult::class, [
                        'competition_entry_id' => $entry->id, 'phase' => $key === 'total' ? 'Total olímpico' : 'Mejor marca',
                        'mark' => $best[$key], 'unit' => 'kg', 'position' => $position,
                        'is_final' => true, 'medal' => $position === 1 ? 'gold' : 'silver',
                        'notes' => self::NOTE.' '.($key === 'total' ? 'Suma de las mejores marcas válidas de arranque y envión.' : 'Mejor intento válido; medalla final de esta prueba.'),
                    ]);
                }
            }
            foreach ([['Entrenador federativo ficticio', $federation->acronym, 'Entrenador'], ['Delegado IND ficticio', 'IND', 'Delegado'], ['Fisioterapeuta ficticio', 'IND', 'Fisioterapeuta']] as $i => [$name, $affiliation, $role]) {
                $person = $this->record('person-'.$i, FederationPerson::class, ['federation_id' => $federation->id, 'name' => $name, 'affiliation' => $affiliation, 'role' => $role]);
                $this->record('participant-person-'.$i, CompetitionParticipant::class, ['competition_id' => $event->id, 'person_id' => $person->id, 'name' => $name, 'affiliation' => $affiliation, 'role' => $role, 'status' => 'participated']);
            }
            $this->audit($event, 'call', 'participant', null, ['athletes' => 5, 'staff' => 3, 'status' => 'called'], '2026-09-12 10:00:00', 'Convocatoria simulada de cinco atletas y tres acompañantes.');
            foreach ([['Transporte', 12000, 11500], ['Alimentación', 9000, 8750], ['Hospedaje', 15000, 14400], ['Arbitraje', 6000, 6000], ['Material deportivo', 5000, 4650], ['Atención médica', 3000, 2700]] as $i => [$concept, $planned, $executed]) {
                foreach (['planned' => $planned, 'executed' => $executed] as $kind => $amount) {
                    $this->record('expense-'.$i.'-'.$kind, CompetitionExpense::class, ['competition_id' => $event->id, 'concept' => $concept.' · Simulado', 'amount' => $amount, 'currency' => 'NIO', 'kind' => $kind, 'notes' => self::NOTE]);
                }
            }
            $this->audit($event, 'results', 'result', null, ['results' => 45, 'final_awards' => 15], '2026-09-26 17:00:00', 'Resultados simulados de arranque, envión y total.');
            $this->audit($event, 'expenses', 'expense', null, ['planned_NIO' => '50000.00', 'executed_NIO' => '48000.00'], '2026-09-26 18:00:00', 'Desglose simulado de presupuesto y ejecución.');
            $event->update(['status' => 'completed', 'change_reason' => 'Cierre de la demostración con resultados y gastos simulados.']);
            $this->audit($event, 'closed', 'activity-updated', ['status' => 'planned'], ['status' => 'completed'], '2026-09-26 18:30:00', $event->change_reason);

            return $event;
        });
        $this->command?->info('Demostración lista: /competitions/'.$event->id.' (5 atletas, 12 pruebas, 45 resultados; NIO 50.000 presupuestados y 48.000 ejecutados).');
    }

    private function reference(string $key, string $class): Model
    {
        $record = FederationSourceRecord::where('source', 'federations-2026')->where('external_key', $key)->first();
        if (! $record || $record->model_type !== $class || ! $model = $class::find($record->model_id)) {
            throw new RuntimeException('Falta la referencia de origen '.$key.'. Carga detenida.');
        }

        return $model;
    }

    private function record(string $key, string $class, array $data): Model
    {
        $model = $class::create($data);
        $this->remember($key, $model);

        return $model;
    }

    private function remember(string $key, Model $model): void
    {
        FederationSourceRecord::create(['source' => self::SOURCE, 'external_key' => $key, 'model_type' => $model::class, 'model_id' => $model->id,
            'fingerprint' => hash('sha256', self::SOURCE.'|'.$key), 'provenance' => ['simulated' => true, 'note' => self::NOTE]]);
    }

    private function audit(Competition $event, string $key, string $action, ?array $before, array $after, string $date, string $reason): void
    {
        $change = $this->record('audit-'.$key, CompetitionChange::class, ['competition_id' => $event->id, 'action' => $action, 'before' => $before, 'after' => $after, 'reason' => self::NOTE.' '.$reason]);
        $change->forceFill(['created_at' => $date, 'updated_at' => $date])->save();
    }

    private function demoModels(): array
    {
        return [Competition::class, SportsModality::class, CompetitionTrial::class, CompetitionEntry::class, CompetitionEntryMember::class, CompetitionResult::class, FederationPerson::class, CompetitionParticipant::class, CompetitionExpense::class, CompetitionChange::class];
    }
}
