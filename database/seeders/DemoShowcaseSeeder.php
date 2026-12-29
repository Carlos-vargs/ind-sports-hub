<?php

namespace Database\Seeders;

use App\Models\AthletePerformance;
use App\Models\AthleteSeason;
use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Models\User;
use App\Services\EventExpenseFunding;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

/** Fictional activity for the demo federations. Run after DatabaseSeeder. */
class DemoShowcaseSeeder extends Seeder
{
    private const NOTE = 'DEMO: fictional data for local evaluation only.';

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('Demo data can only be loaded in local or testing.');
        }

        $actor = User::role('Administrador')->orderBy('id')->firstOrFail();
        $federations = Federation::whereIn('acronym', UseCaseUserSeeder::DEMO_FEDERATIONS)->orderBy('id')->get();

        if (BudgetAllocation::where('reference', 'like', 'DEMO-SHOW-%')->exists()) {
            $this->command?->info('Demo showcase already loaded; nothing changed.');

            return;
        }

        DB::transaction(function () use ($actor, $federations) {
            foreach ($federations as $index => $federation) {
                $this->seedFederation($federation, $index, $actor);
            }
        });
    }

    private function seedFederation(Federation $federation, int $index, User $actor): void
    {
        $sport = Str::after($federation->name, 'Federación Demo de ');
        $categories = [];
        foreach (['Mayor', 'Juvenil'] as $name) {
            $data = ['federation_id' => $federation->id, 'name' => $name, 'discipline' => $sport];
            $categories[] = SportsCategory::firstOrCreate(
                ['federation_id' => $federation->id, 'category_key' => SportsCategory::key($data)],
                [...$data, 'is_active' => true],
            );
        }
        $modality = SportsModality::firstOrCreate(['federation_id' => $federation->id, 'name' => 'Individual']);

        $athletes = $federation->athletes()->orderBy('id')->get();
        foreach ($athletes as $n => $athlete) {
            $category = $categories[$n % 2];
            $registered = now()->subMonthsNoOverflow(($n * 5 + $index) % 12);
            $athlete->forceFill([
                'category_id' => $category->id,
                'category' => $category->name,
                'birth_date' => today()->subYears(16 + ($n * 3 + $index) % 14),
                'created_at' => $registered,
            ])->save();
            AthleteSeason::firstOrCreate(
                ['athlete_id' => $athlete->id, 'federation_id' => $federation->id, 'year' => today()->year],
                ['category_id' => $category->id, 'status' => 'active', 'recorded_by' => $actor->id, 'source' => 'operational'],
            );
            if ($n < 6) {
                AthletePerformance::create([
                    'athlete_id' => $athlete->id, 'federation_id' => $federation->id, 'category_id' => $category->id,
                    'year' => today()->year, 'scope' => $n % 3 === 0 ? 'international' : 'national',
                    'gold_medals' => ($n + $index) % 3, 'silver_medals' => $n % 2, 'bronze_medals' => ($n + 1) % 2,
                    'achievements' => self::NOTE, 'recorded_by' => $actor->id,
                ]);
            }
        }

        $team = NationalTeam::create([
            'federation_id' => $federation->id, 'category_id' => $categories[0]->id, 'modality_id' => $modality->id,
            'name' => "Selección Demo de {$sport}", 'kind' => 'selection', 'is_active' => true,
        ]);
        foreach ($athletes->where('category_id', $categories[0]->id)->take(4) as $athlete) {
            $team->memberships()->create(['athlete_id' => $athlete->id, 'joined_on' => today()->subMonthsNoOverflow(6), 'notes' => self::NOTE]);
        }

        $allocations = [];
        // [suffix, amount, months ago, status]
        foreach ([
            ['A', 120000, 8, 'accepted'],
            ['B', 85000, 4, 'accepted'],
            ['C', 40000, 1, $index % 3 === 0 ? 'cancelled' : 'pending'],
        ] as [$suffix, $amount, $monthsAgo, $status]) {
            $issued = today()->subMonthsNoOverflow(($monthsAgo + $index) % 11);
            $allocation = BudgetAllocation::create([
                'federation_id' => $federation->id, 'reference' => "DEMO-SHOW-{$federation->acronym}-{$suffix}",
                'amount' => $amount + $index * 7500, 'currency' => 'NIO', 'issued_on' => $issued,
                'period_year' => $issued->year, 'period_month' => $issued->month, 'is_simulated' => false,
                'concept' => "Fondos ficticios de demostración para {$sport}", 'status' => $status,
                'created_by' => $actor->id,
                'accepted_by' => $status === 'accepted' ? $actor->id : null,
                'accepted_at' => $status === 'accepted' ? $issued : null,
            ]);
            $allocation->events()->create(['user_id' => $actor->id, 'to_status' => $status, 'observations' => self::NOTE]);
            $allocations[] = $allocation;
        }

        // [title, days from today, scope, status]
        foreach ([
            ['Campeonato Nacional', -210, 'national', 'completed'],
            ['Copa Departamental', -120, 'departmental', 'completed'],
            ['Torneo Centroamericano', -45, 'international', 'completed'],
            ['Festival Juvenil', -10, 'municipal', 'completed'],
            ['Concentración de selección', 9, 'national', 'planned'],
            ['Abierto de temporada', 24, 'regional', 'planned'],
        ] as $n => [$title, $offset, $scope, $status]) {
            $date = today()->addDays($offset + $index);
            $event = Competition::create([
                'federation_id' => $federation->id, 'title' => "{$title} de {$sport} (demo)",
                'scheduled_on' => $date, 'ends_on' => $date->copy()->addDay(), 'date_precision' => 'exact',
                'activity_kind' => $n === 4 ? 'training' : 'competition', 'status' => $status, 'scope' => $scope,
                'types' => [$scope], 'venue' => 'Polideportivo ficticio', 'location' => $federation->headquarters,
                'organizer' => $federation->acronym, 'planning_notes' => self::NOTE, 'is_simulated' => false,
                'expected_athletes' => 6, 'expected_staff' => 2, 'recorded_by' => $actor->id,
            ]);
            $event->categories()->sync([$categories[0]->id]);
            $this->seedResults($event, $athletes->where('category_id', $categories[0]->id)->take(3)->values(), $categories[0], $modality, $actor);
            $this->seedExpenses($event, $allocations[$n < 2 ? 0 : 1], $actor, $n);
        }
    }

    private function seedResults(Competition $event, $athletes, SportsCategory $category, SportsModality $modality, User $actor): void
    {
        $completed = $event->status === 'completed';
        $trial = $event->trials()->create([
            'name' => 'Final individual', 'category_id' => $category->id,
            'modality_id' => $modality->id, 'participation_kind' => 'individual',
        ]);
        foreach ($athletes as $position => $athlete) {
            $name = "{$athlete->first_name} {$athlete->last_name}";
            $participant = $event->participants()->create([
                'athlete_id' => $athlete->id, 'name' => $name, 'affiliation' => $event->organizer,
                'role' => 'Atleta', 'status' => $completed ? 'participated' : 'called',
            ]);
            $entry = $trial->entries()->create(['name' => $name]);
            $entry->members()->create(['competition_participant_id' => $participant->id, 'name' => $name]);
            if ($completed) {
                $entry->results()->create([
                    'phase' => 'Final', 'position' => $position + 1, 'medal' => ['gold', 'silver', 'bronze'][$position],
                    'is_final' => true, 'notes' => self::NOTE, 'recorded_by' => $actor->id,
                ]);
            }
        }
    }

    private function seedExpenses(Competition $event, BudgetAllocation $allocation, User $actor, int $n): void
    {
        foreach ([['Transporte', 6500], ['Alimentación', 4800], ['Hospedaje', 7200]] as $i => [$concept, $amount]) {
            $event->expenses()->create([
                'concept' => "{$concept} (demo)", 'amount' => $amount + $n * 250 + $i * 100, 'currency' => 'NIO',
                'kind' => 'planned', 'notes' => self::NOTE, 'recorded_by' => $actor->id,
            ]);
        }
        if ($event->status !== 'completed') {
            return;
        }
        $rows = [];
        foreach ([['Transporte', 6100], ['Alimentación', 4650], ['Hospedaje', 6900]] as [$concept, $amount]) {
            $rows[] = [
                'concept' => "{$concept} (demo)", 'amount' => (string) ($amount + $n * 200), 'currency' => 'NIO',
                'kind' => 'executed', 'notes' => self::NOTE, 'budget_allocation_id' => $allocation->id,
                'reason' => self::NOTE,
            ];
        }
        app(EventExpenseFunding::class)->run($event, $actor->id, (string) Str::uuid(), $rows);
    }
}
