<?php

use App\Models\Athlete;
use App\Models\AthletePerformance;
use App\Models\BudgetAllocation;
use App\Models\BudgetExpenseMovement;
use App\Models\Competition;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Models\FederationSourceRecord;
use App\Models\NationalTeamMembership;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Models\User;
use App\Services\CompetitionRecords;
use App\Services\EventExpenseFunding;
use App\Services\FederationAnnualReport;
use App\Services\FederationCalendarExport;
use Database\Seeders\RolePermissionSeeder;
use Database\Seeders\WeightliftingDemoBudgetSeeder;
use Database\Seeders\WeightliftingDemoEventSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

function weightliftingDemoReferences(): Federation
{
    $remember = function ($key, $model) {
        FederationSourceRecord::create(['source' => 'federations-2026', 'external_key' => $key, 'model_type' => $model::class, 'model_id' => $model->id, 'fingerprint' => hash('sha256', $key), 'provenance' => ['fictional_fixture' => true]]);
    };
    $federation = Federation::factory()->create(['acronym' => 'FEDELEPNI']);
    $remember('pesas', $federation);
    $categories = [];
    foreach (['60-kg-male', '70-kg-male', '69-kg-female', '53-kg-female'] as $key) {
        $category = SportsCategory::create(['federation_id' => $federation->id, 'name' => $key, 'discipline' => 'Pesas', 'sex' => str_ends_with($key, 'female') ? 'female' : 'male', 'category_key' => $key]);
        $categories[$key] = $category;
        $remember('pesas-category-'.$key, $category);
    }
    foreach ([1 => '60-kg-male', 2 => '70-kg-male', 6 => '69-kg-female', 8 => '69-kg-female', 9 => '53-kg-female'] as $number => $key) {
        $athlete = Athlete::factory()->for($federation)->create(['first_name' => 'Atleta', 'last_name' => 'Ficticio '.$number, 'category_id' => $categories[$key]->id]);
        $remember('pesas-athlete-'.$number, $athlete);
    }

    return $federation;
}

test('weightlifting demo populates structured results athlete histories categories audit and separate expense totals', function () {
    $federation = weightliftingDemoReferences();
    $athletesBefore = Athlete::all()->map->getRawOriginal()->all();
    $this->seed(WeightliftingDemoEventSeeder::class);
    $event = Competition::sole();
    expect($event->status)->toBe('completed')->and($event->categories()->count())->toBe(4)
        ->and($event->participants()->count())->toBe(8)->and($event->trials()->count())->toBe(12)
        ->and(SportsModality::count())->toBe(3)->and($event->changes()->count())->toBe(5)
        ->and($event->changes()->orderBy('created_at')->first()->action)->toBe('activity-created')
        ->and(Athlete::all()->map->getRawOriginal()->all())->toBe($athletesBefore)
        ->and(AthletePerformance::count())->toBe(0)->and(NationalTeamMembership::count())->toBe(0)->and(BudgetAllocation::count())->toBe(0);
    $records = app(CompetitionRecords::class);
    expect($records->expenseTotals($event))->toBe(['planned_NIO' => '50000.00', 'executed_NIO' => '48000.00']);
    foreach (Athlete::all() as $athlete) {
        $results = $records->resultsFor($athlete);
        expect($results)->toHaveCount(9)->and($results->where('is_final', true))->toHaveCount(3)
            ->and($results->where('is_final', false)->whereNotNull('medal'))->toHaveCount(0);
        $finals = $results->where('is_final', true);
        expect((float) $finals->firstWhere('phase', 'Total olímpico')['mark'])->toBe($finals->where('phase', 'Mejor marca')->sum(fn ($result) => (float) $result['mark']));
        expect($results->every(fn ($result) => str_contains($result['notes'], 'DEMOSTRACIÓN')))->toBeTrue();
    }
    $report = app(FederationAnnualReport::class)->build($federation, 2026);
    expect($report['event_results'])->toHaveCount(45)->and($report['medals']['gold_medals'])->toBe(12)->and($report['medals']['silver_medals'])->toBe(3);
    $calendar = app(FederationCalendarExport::class)->build($federation, '2026-09-01', '2026-09-30', ['participants', 'results', 'expenses']);
    expect(collect($calendar['sections'])->firstWhere('title', 'Resultados')['rows'])->toHaveCount(45)
        ->and(collect($calendar['sections'])->firstWhere('title', 'Participantes')['rows'])->toHaveCount(8)
        ->and(collect($calendar['sections'])->firstWhere('title', 'Gastos')['rows'])->toHaveCount(12);
});

test('repeating the demo reuses modalities and preserves manual edits without duplicates', function () {
    $federation = weightliftingDemoReferences();
    SportsModality::create(['federation_id' => $federation->id, 'name' => 'Arranque']);
    $this->seed(WeightliftingDemoEventSeeder::class);
    $event = Competition::sole();
    $event->update(['title' => 'Demostración editada']);
    $expense = CompetitionExpense::first();
    $expense->update(['amount' => '123.45']);
    $this->seed(WeightliftingDemoEventSeeder::class);
    expect(Competition::count())->toBe(1)->and(SportsModality::count())->toBe(3)
        ->and(FederationSourceRecord::where('source', WeightliftingDemoEventSeeder::SOURCE)->count())->toBe(119)
        ->and($event->fresh()->title)->toBe('Demostración editada')->and($expense->fresh()->amount)->toBe('123.45');
});

test('missing or foreign source references stop the demo before writing', function () {
    weightliftingDemoReferences();
    FederationSourceRecord::where('external_key', 'pesas-athlete-9')->delete();
    expect(fn () => $this->seed(WeightliftingDemoEventSeeder::class))->toThrow(RuntimeException::class);
    expect(Competition::count())->toBe(0)->and(SportsModality::count())->toBe(0);
});

test('an expense insertion failure rolls back the entire demonstration', function () {
    weightliftingDemoReferences();
    DB::unprepared("CREATE TRIGGER demo_expense_failure BEFORE INSERT ON competition_expenses BEGIN SELECT RAISE(ABORT, 'fictional failure'); END");
    expect(fn () => $this->seed(WeightliftingDemoEventSeeder::class))->toThrow(QueryException::class);
    expect(Competition::count())->toBe(0)->and(SportsModality::count())->toBe(0)
        ->and(FederationSourceRecord::where('source', WeightliftingDemoEventSeeder::SOURCE)->count())->toBe(0);
});

test('the demo refuses nonlocal execution', function () {
    $original = app()->environment();
    app()->instance('env', 'production');
    try {
        expect(fn () => (new WeightliftingDemoEventSeeder)->run())->toThrow(RuntimeException::class);
        expect(Competition::count())->toBe(0);
    } finally {
        app()->instance('env', $original);
    }
});

test('foreign athletes and deleted demo records require reconciliation', function () {
    weightliftingDemoReferences();
    $reference = FederationSourceRecord::where('external_key', 'pesas-athlete-9')->sole();
    $originalId = $reference->model_id;
    $foreign = Athlete::factory()->create();
    $reference->update(['model_id' => $foreign->id]);
    expect(fn () => $this->seed(WeightliftingDemoEventSeeder::class))->toThrow(RuntimeException::class);
    expect(Competition::count())->toBe(0);
    $reference->update(['model_id' => $originalId]);
    $this->seed(WeightliftingDemoEventSeeder::class);
    $event = Competition::sole();
    $event->trials()->first()->entries()->first()->results()->first()->delete();
    expect(fn () => $this->seed(WeightliftingDemoEventSeeder::class))->toThrow(RuntimeException::class);
    expect(Competition::count())->toBe(1)->and(app(CompetitionRecords::class)->resultQuery($event->federation_id)->count())->toBe(44);
});

test('demo budget funds only simulated expenses and preserves manual corrections on repeat', function () {
    $federation = weightliftingDemoReferences();
    $this->seed(RolePermissionSeeder::class);
    $admin = User::factory()->create();
    $admin->assignRole('Administrador');
    $this->seed(WeightliftingDemoEventSeeder::class);
    $this->seed(WeightliftingDemoBudgetSeeder::class);
    $allocation = BudgetAllocation::sole();
    expect($allocation->is_simulated)->toBeTrue()
        ->and(app(EventExpenseFunding::class)->balance($allocation))->toBe(['consumed' => '48000.00', 'available' => '2000.00'])
        ->and(BudgetAllocation::acceptedTotal($federation->id, 2026))->toBe('0.00')
        ->and(BudgetExpenseMovement::count())->toBe(6);
    $allocation->update(['concept' => 'Descripción ficticia corregida manualmente']);
    $this->seed(WeightliftingDemoBudgetSeeder::class);
    expect(BudgetAllocation::count())->toBe(1)->and(BudgetExpenseMovement::count())->toBe(6)
        ->and($allocation->fresh()->concept)->toBe('Descripción ficticia corregida manualmente');
});

test('demo budget requires references and an administrator and rolls back failures', function () {
    $this->seed(RolePermissionSeeder::class);
    weightliftingDemoReferences();
    $this->seed(WeightliftingDemoEventSeeder::class);
    expect(fn () => $this->seed(WeightliftingDemoBudgetSeeder::class))->toThrow(RuntimeException::class);
    expect(BudgetAllocation::count())->toBe(0)->and(BudgetExpenseMovement::count())->toBe(0);
    $admin = User::factory()->create();
    $admin->assignRole('Administrador');
    DB::unprepared("CREATE TRIGGER fictional_ledger_failure BEFORE INSERT ON budget_expense_movements BEGIN SELECT RAISE(ABORT, 'fictional failure'); END");
    expect(fn () => $this->seed(WeightliftingDemoBudgetSeeder::class))->toThrow(QueryException::class);
    expect(BudgetAllocation::count())->toBe(0)->and(BudgetExpenseMovement::count())->toBe(0)
        ->and(CompetitionExpense::where('funding_status', 'linked')->count())->toBe(0);
});
