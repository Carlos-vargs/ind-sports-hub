<?php

namespace Database\Seeders;

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\SportsCategory;
use App\Models\User;
use App\Services\AthleteHistory;
use App\Services\AthletePoints;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class FenikaAthleteRanksDemoSeeder extends Seeder
{
    public const SOURCE = 'fenika-athlete-ranks-demo-v1';

    public const NOTE = 'PRUEBA LOCAL: atleta e historial completamente ficticios; no acreditan resultados reales.';

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('La carga solo admite local/testing.');
        }
        DB::transaction(function () {
            DB::table('migrations')->orderBy('id')->lockForUpdate()->first();
            $federation = Federation::where('acronym', 'FENIKA-DO')->sole();
            $category = SportsCategory::where('federation_id', $federation->id)->where('name', 'Senior -67 kg')
                ->where('discipline', 'Karate Do')->where('is_active', true)->sole();
            $actor = User::role('Administrador')->orderBy('id')->first();
            if (! $actor) {
                throw new RuntimeException('Se requiere un administrador existente; no se crean cuentas.');
            }
            $cases = [
                'Bronce' => ['scope' => 'national', 'gold_medals' => 0, 'silver_medals' => 0, 'bronze_medals' => 1],
                'Plata' => ['scope' => 'international', 'gold_medals' => 0, 'silver_medals' => 1, 'bronze_medals' => 0],
                'Oro' => ['scope' => 'national', 'gold_medals' => 3, 'silver_medals' => 0, 'bronze_medals' => 0],
            ];
            $refs = FederationSourceRecord::where('source', self::SOURCE)->get()->keyBy('external_key');
            $keys = ['complete'];
            foreach (array_keys($cases) as $rank) {
                foreach (['athlete', 'season', 'history'] as $kind) {
                    $keys[] = $kind.'-'.$rank;
                }
            }
            if ($refs->isNotEmpty()) {
                if ($refs->count() !== count($keys) || array_diff($keys, $refs->keys()->all())
                    || ($refs->get('complete')?->provenance['references'] ?? null) !== count($keys)
                    || $refs->get('complete')?->model_id !== $federation->id) {
                    throw new RuntimeException('Carga incompleta: conciliar referencias sin sobrescribir cambios.');
                }
                foreach ($refs as $ref) {
                    if (! in_array($ref->model_type, [Athlete::class, AthleteSeason::class, AthletePerformance::class, Federation::class], true)
                        || ! $ref->model_type::find($ref->model_id)) {
                        throw new RuntimeException('Falta un registro de prueba: carga detenida.');
                    }
                }
                $athletes = Athlete::whereIn('id', collect(array_keys($cases))->map(fn ($rank) => $refs['athlete-'.$rank]->model_id))->get();
                $this->command?->info('Carga existente; cambios manuales conservados. No se renuevan historiales ni temporadas.');
                $this->summary($athletes);

                return;
            }
            $historicalKeys = array_map(fn ($rank) => self::SOURCE.'-'.$rank, array_keys($cases));
            if (Athlete::whereIn('historical_key', $historicalKeys)->exists()
                || AthletePerformance::whereIn('historical_reference', $historicalKeys)->exists()) {
                throw new RuntimeException('Existen datos de esta carga sin referencias: conciliar antes de repetir.');
            }
            $athletes = collect();
            foreach ($cases as $rank => $history) {
                $athlete = $this->record('athlete-'.$rank, Athlete::create([
                    'federation_id' => $federation->id, 'first_name' => 'PRUEBA '.$rank, 'last_name' => 'FENIKA',
                    'discipline' => 'Karate Do', 'category_id' => $category->id, 'category' => $category->name,
                    'status' => 'active', 'age' => 25, 'birth_date' => null, 'is_high_performance' => false,
                    'historical_key' => self::SOURCE.'-'.$rank,
                ]));
                $this->record('season-'.$rank, app(AthleteHistory::class)->current($athlete, $actor->id));
                $this->record('history-'.$rank, $athlete->performances()->create([
                    ...$history, 'federation_id' => $federation->id, 'category_id' => $category->id, 'year' => today()->year,
                    'achievements' => self::NOTE, 'recorded_by' => $actor->id, 'historical_reference' => self::SOURCE.'-'.$rank,
                ]));
                $athletes->push($athlete);
            }
            $scores = app(AthletePoints::class)->forAthletes($athletes);
            foreach ($athletes->values() as $index => $athlete) {
                if ($scores[$athlete->id]['score_points'] !== [20, 60, 120][$index]
                    || $scores[$athlete->id]['is_elite'] !== ($index === 2)) {
                    throw new RuntimeException('El cálculo de puntos no coincide con la demostración; carga revertida.');
                }
            }
            $this->record('complete', $federation, ['references' => count($keys), 'loaded_on' => today()->toDateString()]);
            $this->summary($athletes);
        });
    }

    private function record(string $key, Model $model, array $provenance = []): Model
    {
        FederationSourceRecord::create(['source' => self::SOURCE, 'external_key' => $key, 'model_type' => $model::class, 'model_id' => $model->id,
            'fingerprint' => hash('sha256', self::SOURCE.'|'.$key), 'provenance' => ['note' => self::NOTE, ...$provenance]]);

        return $model;
    }

    private function summary($athletes): void
    {
        $scores = app(AthletePoints::class)->forAthletes($athletes);
        foreach ($athletes as $athlete) {
            $score = $scores[$athlete->id];
            $this->command?->info($athlete->first_name.' '.$athlete->last_name.' · '.$score['score_points'].' puntos'
                .($score['is_elite'] ? ' · ÉLITE' : '').' · '.route('federations.athletes.show', [$athlete->federation_id, $athlete->id]));
        }
    }
}
