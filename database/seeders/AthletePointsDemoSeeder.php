<?php

namespace Database\Seeders;

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Models\User;
use App\Services\AthletePoints;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class AthletePointsDemoSeeder extends Seeder
{
    public const SOURCE = 'athlete-points-flow-demo-v1';

    public const NOTE = 'PRUEBA LOCAL: datos completamente ficticios; no acreditan resultados reales. Federación exclusiva de pruebas.';

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('La carga solo admite local/testing.');
        }
        DB::transaction(function () {
            DB::table('migrations')->orderBy('id')->lockForUpdate()->first();
            $refs = FederationSourceRecord::where('source', self::SOURCE)->get();
            if ($refs->isNotEmpty()) {
                $manifest = $refs->firstWhere('external_key', 'complete');
                if (! $manifest || ($manifest->provenance['references'] ?? null) !== $refs->count()) {
                    throw new RuntimeException('Carga incompleta: conciliar referencias sin sobrescribir cambios.');
                }
                foreach ($refs as $ref) {
                    if (! is_subclass_of($ref->model_type, Model::class) || ! $ref->model_type::find($ref->model_id)) {
                        throw new RuntimeException('Falta un registro de prueba: carga detenida.');
                    }
                }
                $this->command?->info('Carga existente; cambios manuales conservados y registros omitidos.');
                $this->summary($refs->firstWhere('external_key', 'federation')->model_id);

                return;
            }
            $actor = User::role('Administrador')->orderBy('id')->first();
            if (! $actor) {
                throw new RuntimeException('Se requiere un administrador existente; no se crean cuentas.');
            }
            $federation = $this->record('federation', Federation::create([
                'name' => 'PRUEBA · Federación de evaluación deportiva', 'acronym' => 'TEST-PTS',
                'headquarters' => 'Sede ficticia, Managua', 'description' => self::NOTE,
            ]));
            $categories = [];
            foreach (['Mayor', 'Juvenil'] as $name) {
                $data = ['federation_id' => $federation->id, 'name' => $name, 'discipline' => 'Atletismo'];
                $category = $this->record('category-'.$name, SportsCategory::create([...$data, 'category_key' => SportsCategory::key($data), 'is_active' => true]));
                $this->record('base-'.$name, $category->base);
                $categories[$name] = $category;
            }
            $modality = $this->record('modality', SportsModality::create(['federation_id' => $federation->id, 'name' => 'Carrera · prueba local', 'is_active' => true]));
            $athletes = [];
            foreach ([['Ana', 'Ríos', 25], ['Carlos', 'Sol', 35], ['Lucía', 'Vega', 23], ['Diego', 'Luz', null], ['Elena', 'Mar', 24], ['Fabio', 'Paz', 26], ['Gabriela', 'Sur', 25], ['Hugo', 'Valle', 18]] as $index => [$first, $last, $age]) {
                $number = $index + 1;
                $category = $categories[$number === 8 ? 'Juvenil' : 'Mayor'];
                $athlete = $this->record('athlete-'.$number, Athlete::create([
                    'federation_id' => $federation->id, 'first_name' => 'PRUEBA '.$first, 'last_name' => $last,
                    'discipline' => 'Atletismo', 'category_id' => $category->id, 'category' => $category->name,
                    'birth_date' => $age === null ? null : today()->subYears($age), 'status' => 'active', 'is_high_performance' => false,
                    'historical_key' => self::SOURCE.'-'.$number,
                ]));
                $athletes[$number] = $athlete;
                foreach ([today()->year - 1, today()->year] as $year) {
                    $this->record('season-'.$number.'-'.$year, AthleteSeason::create(['athlete_id' => $athlete->id, 'federation_id' => $federation->id,
                        'category_id' => $category->id, 'year' => $year, 'status' => 'active', 'is_high_performance' => false,
                        'recorded_by' => $actor->id, 'source' => 'operational']));
                }
            }
            $team = $this->record('team', NationalTeam::create(['federation_id' => $federation->id, 'category_id' => $categories['Mayor']->id,
                'modality_id' => $modality->id, 'name' => 'PRUEBA · Selección de relevos', 'kind' => 'selection', 'is_active' => true]));
            foreach ([6, 7] as $number) {
                $this->record('membership-'.$number, $team->memberships()->create(['athlete_id' => $athletes[$number]->id,
                    'joined_on' => today()->subMonthsNoOverflow(3), 'notes' => self::NOTE]));
            }
            // Correct lifecycle: plan, call, effective roster, trials/results, close.
            $event = function (string $key, array $roster, string $scope, int $position, bool $simulated = false, bool $collective = false) use ($federation, $athletes, $actor, $modality, $team) {
                $date = today()->dayOfYear > 7 ? today()->subDays(7) : today();
                $competition = $this->record('event-'.$key, Competition::create([
                    'federation_id' => $federation->id, 'title' => 'PRUEBA · '.$key, 'scheduled_on' => $date, 'ends_on' => $date,
                    'date_precision' => 'exact', 'activity_kind' => 'competition', 'status' => 'planned', 'scope' => $scope,
                    'is_simulated' => $simulated, 'organizer' => $federation->acronym, 'venue' => 'Estadio ficticio', 'location' => 'Managua',
                    'planning_notes' => self::NOTE, 'recorded_by' => $actor->id,
                ]));
                $this->audit($key.'-planned', $competition, $actor, 'activity-created', null, ['status' => 'planned'], $date->copy()->subDays(14));
                $competition->categories()->sync(collect(array_keys($roster))->map(fn ($number) => $athletes[$number]->category_id)->unique()->all());
                $participants = [];
                foreach ($roster as $number => $status) {
                    $athlete = $athletes[$number];
                    $participant = $this->record('participant-'.$key.'-'.$number, $competition->participants()->create(['athlete_id' => $athlete->id,
                        'name' => $athlete->first_name.' '.$athlete->last_name, 'affiliation' => $federation->acronym, 'role' => 'Atleta', 'status' => 'called']));
                    $this->audit($key.'-called-'.$number, $competition, $actor, 'participant', null, ['participant_id' => $participant->id, 'status' => 'called'], $date->copy()->subDays(5));
                    $participants[] = $participant;
                }
                $trial = $this->record('trial-'.$key, $competition->trials()->create(['name' => $collective ? 'Relevo por equipos' : 'Carrera individual',
                    'category_id' => $athletes[array_key_first($roster)]->category_id, 'modality_id' => $modality->id, 'participation_kind' => $collective ? 'team' : 'individual']));
                $entry = $this->record('entry-'.$key, $trial->entries()->create(['name' => $collective ? 'PRUEBA · Equipo de relevos' : $participants[0]->name, 'national_team_id' => $collective ? $team->id : null]));
                foreach ($participants as $participant) {
                    $this->record('member-'.$key.'-'.$participant->id, $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => $participant->name]));
                }
                $this->audit($key.'-entry', $competition, $actor, 'entry', null, ['entry_id' => $entry->id, 'participant_ids' => array_map(fn ($participant) => $participant->id, $participants)], $date);
                foreach ($participants as $index => $participant) {
                    $number = array_keys($roster)[$index];
                    $status = $roster[$number];
                    $participant->update(['status' => $status]);
                    $this->audit($key.'-effective-'.$number, $competition, $actor, 'participant', ['status' => 'called'], ['participant_id' => $participant->id, 'status' => $status], $date->copy()->addMinute());
                }
                $this->record('heat-'.$key, $entry->results()->create(['phase' => 'Clasificatoria', 'mark' => 12.4, 'unit' => 's', 'is_final' => false, 'position' => 1, 'notes' => self::NOTE, 'recorded_by' => $actor->id]));
                $result = $this->record('result-'.$key, $entry->results()->create(['phase' => 'Final', 'mark' => $collective ? 44.2 : 11.6, 'unit' => 's', 'is_final' => true,
                    'position' => $position, 'medal' => [1 => 'gold', 2 => 'silver', 3 => 'bronze'][$position], 'notes' => self::NOTE, 'recorded_by' => $actor->id]));
                $this->audit($key.'-results', $competition, $actor, 'result', null, ['result_id' => $result->id, 'is_final' => true], $date->copy()->addMinutes(2));
                $competition->update(['status' => 'completed']);
                $this->audit($key.'-closed', $competition, $actor, 'activity-updated', ['status' => 'planned'], ['status' => 'completed'], $date->copy()->addMinutes(3));

                return $result;
            };
            $result = $event('Oro internacional · Ana', [1 => 'participated'], 'international', 1);
            $event('Bronce nacional · Ana', [1 => 'participated'], 'national', 3);
            $event('Oro internacional · Carlos', [2 => 'participated'], 'international', 1);
            $event('Bronce nacional · Carlos', [2 => 'participated'], 'national', 3);
            $event('Relevo nacional', [6 => 'participated', 7 => 'withdrawn'], 'national', 1, false, true);
            $event('Simulación excluida', [1 => 'participated'], 'international', 1, true);
            foreach ([
                [1, 'international', 2026, 1, 0, $result->id],
                [3, 'municipal', 2026, 10, 0, null],
                [4, 'international', 2026, 2, 0, null],
                [5, 'international', 2024, 3, 0, null],
                [8, 'national', 2026, 2, 1, null],
            ] as [$number, $scope, $year, $gold, $silver, $linked]) {
                // Years are relative to the first load, not moved on retries.
                $year = today()->year - (2026 - $year);
                $athlete = $athletes[$number];
                $this->record('history-'.$number, AthletePerformance::create(['athlete_id' => $athlete->id, 'federation_id' => $federation->id, 'category_id' => $athlete->category_id,
                    'year' => $year, 'scope' => $scope, 'gold_medals' => $gold, 'silver_medals' => $silver, 'bronze_medals' => 0,
                    'competition_result_id' => $linked, 'achievements' => self::NOTE.' '.($linked ? 'Conciliado con resultado; no duplicar puntos.' : 'Medallas de un mismo año y alcance.'),
                    'recorded_by' => $actor->id, 'historical_reference' => self::SOURCE.'-history-'.$number]));
            }
            $count = FederationSourceRecord::where('source', self::SOURCE)->count() + 1;
            $this->record('complete', $federation, ['references' => $count, 'loaded_on' => today()->toDateString()]);
            $this->summary($federation->id);
        });
    }

    private function summary(int $federationId): void
    {
        $athletes = Athlete::where('federation_id', $federationId)->orderBy('id')->get();
        $scores = app(AthletePoints::class)->forAthletes($athletes);
        $this->command?->info('/federations/'.$federationId);
        foreach ($athletes as $athlete) {
            $score = $scores[$athlete->id];
            $this->command?->info($athlete->first_name.' '.$athlete->last_name.' · '.$score['score_points'].' puntos'.($score['is_elite'] ? ' · ÉLITE' : '').' · /federations/'.$federationId.'/athletes/'.$athlete->id);
        }
    }

    private function record(string $key, Model $model, array $provenance = []): Model
    {
        FederationSourceRecord::create(['source' => self::SOURCE, 'external_key' => $key, 'model_type' => $model::class, 'model_id' => $model->id,
            'fingerprint' => hash('sha256', self::SOURCE.'|'.$key), 'provenance' => ['note' => self::NOTE, ...$provenance]]);

        return $model;
    }

    private function audit(string $key, Competition $event, User $actor, string $action, ?array $before, array $after, $date): void
    {
        $record = $this->record('audit-'.$key, $event->changes()->create(['recorded_by' => $actor->id, 'action' => $action, 'before' => $before, 'after' => $after, 'reason' => self::NOTE]));
        $record->forceFill(['created_at' => $date, 'updated_at' => $date])->save();
    }
}
