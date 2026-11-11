<?php

use App\Models\Athlete;
use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\FederationActivity;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->travelTo(Carbon::parse('2026-01-31 12:00:00'));
    $this->user = User::factory()->create();
    $this->user->givePermissionTo(array_map(
        fn ($name) => Permission::findOrCreate($name),
        ['federations.view', 'athletes.view', 'competitions.view'],
    ));
    $this->federation = Federation::factory()->create();
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
});

test('dashboard assigns registrations to the institutional day month and year', function () {
    $this->travelTo(Carbon::parse('2027-01-01 02:00:00', 'UTC'));
    foreach (['2026-12-01 05:59:59', '2026-12-01 06:00:00', '2027-01-01 02:00:00', '2027-01-01 06:00:00'] as $created) {
        Athlete::factory()->for($this->federation)->create(['created_at' => $created]);
    }
    Competition::create(['federation_id' => $this->federation->id, 'title' => 'Registro nocturno', 'scheduled_on' => '2026-12-31', 'created_at' => '2027-01-01 02:00:00']);
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('calendarSummary.year', 2026)
        ->where('athleteRegistrations.10.value', 1)
        ->where('athleteRegistrations.11.value', 2)
        ->where('recentAthletes.1.registeredAt', '2026-12-31')
        ->where('recentActivities.0.registeredAt', '2026-12-31'));
});

test('dashboard counts calendar dates statuses and upcoming boundaries without legacy activity', function () {
    $events = [
        ['scheduled_on' => '2025-12-31', 'ends_on' => '2026-01-01', 'status' => 'completed'],
        ['scheduled_on' => '2026-01-01', 'status' => 'completed'],
        ['scheduled_on' => '2026-01-31', 'status' => 'planned'],
        ['scheduled_on' => '2026-03-02', 'status' => 'pending'],
        ['scheduled_on' => '2026-03-03', 'status' => 'planned'],
        ['scheduled_on' => '2026-02-01', 'status' => 'cancelled'],
        ['scheduled_on' => '2026-02-01', 'status' => 'suspended'],
        ['scheduled_on' => '2026-02-01', 'status' => 'completed'],
        ['scheduled_on' => '2026-01-30', 'status' => 'planned'],
        ['scheduled_on' => null, 'calendar_year' => 2026, 'status' => 'pending'],
        ['scheduled_on' => null, 'calendar_year' => 2025, 'status' => 'pending'],
        ['scheduled_on' => '2026-01-15', 'status' => 'cancelled'],
        ['scheduled_on' => '2026-01-16', 'status' => 'suspended'],
    ];
    foreach ($events as $index => $event) {
        Competition::create(['federation_id' => $this->federation->id, 'title' => "Evento $index", ...$event]);
    }
    FederationActivity::create(['federation_id' => $this->federation->id, 'title' => 'Actividad antigua', 'occurred_at' => now()]);

    $this->get('/dashboard')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->where('summary.monthlyActivities', 6)
        ->where('calendarSummary', ['year' => 2026, 'registered' => 11, 'completed' => 2, 'undated' => 1, 'upcoming' => 2])
        ->has('recentActivities', 4)
        ->where('recentActivities.0.title', 'Evento 12')
        ->where('recentActivities.0.registeredAt', '2026-01-31')
        ->missing('demo'));
});

test('monthly athlete registrations include inactive athletes zero months and both year boundaries', function () {
    foreach (['2025-01-31 23:59:59', '2025-02-01 00:00:00', '2025-12-31 23:59:59', '2026-01-01 00:00:00', '2026-01-31 23:59:59', '2026-02-01 00:00:00'] as $date) {
        Athlete::factory()->inactive()->for($this->federation)->create(['created_at' => Carbon::parse($date, 'America/Managua')->utc()]);
    }
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->has('athleteRegistrations', 12)
        ->where('athleteRegistrations.0.label', 'feb. 2025')
        ->where('athleteRegistrations.0.value', 1)
        ->where('athleteRegistrations.1.value', 0)
        ->where('athleteRegistrations.10.label', 'dic. 2025')
        ->where('athleteRegistrations.10.value', 1)
        ->where('athleteRegistrations.11.label', 'ene. 2026')
        ->where('athleteRegistrations.11.value', 2)
        ->where('summary.activeAthletes', 0));
});

test('discipline distribution preserves all active athletes beyond the six largest disciplines', function () {
    foreach (range(1, 8) as $count) {
        Athlete::factory()->count($count)->for($this->federation)->create(['discipline' => "Disciplina $count"]);
    }
    Athlete::factory()->inactive()->for($this->federation)->create(['discipline' => 'Inactiva']);
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('summary.activeAthletes', 36)
        ->has('disciplineDistribution', 7)
        ->where('disciplineDistribution.0', ['name' => 'Disciplina 8', 'value' => 8])
        ->where('disciplineDistribution.6', ['name' => 'Otras', 'value' => 3])
        ->where('disciplineDistribution', fn ($values) => collect($values)->sum('value') === 36));
});

test('dashboard filters every sports aggregate and recent list by assigned federation', function () {
    $other = Federation::factory()->create();
    foreach ([$this->federation, $other] as $federation) {
        Athlete::factory()->for($federation)->create(['discipline' => $federation->acronym]);
        Competition::create(['federation_id' => $federation->id, 'title' => $federation->acronym, 'scheduled_on' => now()->toDateString(), 'status' => 'planned']);
    }
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('summary.federations', 1)->where('summary.activeAthletes', 1)
        ->where('summary.monthlyActivities', 1)->where('summary.users', null)
        ->where('calendarSummary.registered', 1)->where('calendarSummary.upcoming', 1)
        ->where('athleteRegistrations.11.value', 1)
        ->has('disciplineDistribution', 1)->where('disciplineDistribution.0.name', $this->federation->acronym)
        ->has('recentAthletes', 1)->where('recentAthletes.0.federation.id', $this->federation->id)
        ->has('recentActivities', 1)->where('recentActivities.0.federation', $this->federation->acronym));

    $this->user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('summary.federations', 2)->where('summary.activeAthletes', 2)
        ->where('calendarSummary.registered', 2)->where('athleteRegistrations.11.value', 2));
});

test('module permissions protect payloads independently of federation scope', function () {
    Athlete::factory()->for($this->federation)->create();
    Competition::create(['federation_id' => $this->federation->id, 'title' => 'Reservado', 'scheduled_on' => now()->toDateString()]);
    $this->user->syncPermissions([]);
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('access.canViewAthletes', false)->where('access.canViewCompetitions', false)
        ->where('access.canViewUsers', false)->where('summary.users', null)
        ->where('summary.activeAthletes', 0)->where('summary.federations', 0)->where('summary.monthlyActivities', 0)
        ->where('calendarSummary.registered', 0)->where('calendarSummary.upcoming', 0)
        ->where('athleteRegistrations', fn ($values) => collect($values)->sum('value') === 0)
        ->has('disciplineDistribution', 0)->has('recentAthletes', 0)->has('recentActivities', 0));

    $this->user->givePermissionTo(Permission::findOrCreate('users.view'), Permission::findOrCreate('competitions.view'));
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('access.canViewUsers', true)->where('summary.users', 1)
        ->where('access.canViewAthletes', false)->where('access.canViewCompetitions', true)
        ->has('recentAthletes', 0)->has('recentActivities', 1));
});

test('empty and unassigned dashboards return zero counts and twelve empty months', function () {
    Athlete::factory()->for($this->federation)->create();
    Competition::create(['federation_id' => $this->federation->id, 'title' => 'Fuera de alcance', 'scheduled_on' => now()->toDateString()]);
    $this->user->federations()->detach();
    $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
        ->where('summary.federations', 0)->where('summary.activeAthletes', 0)->where('summary.monthlyActivities', 0)
        ->where('calendarSummary', ['year' => 2026, 'registered' => 0, 'completed' => 0, 'undated' => 0, 'upcoming' => 0])
        ->has('athleteRegistrations', 12)
        ->where('athleteRegistrations', fn ($values) => collect($values)->every(fn ($month) => $month['value'] === 0))
        ->has('disciplineDistribution', 0)->has('recentAthletes', 0)->has('recentActivities', 0));
});

test('financial dashboard uses twelve months and permission scoped analytics', function () {
    $this->withoutVite();
    $create = function ($federation, $date, $amount) {
        BudgetAllocation::create(['federation_id' => $federation->id, 'reference' => (string) Str::ulid(), 'concept' => 'Prueba', 'issued_on' => $date, 'period_year' => 2025, 'period_month' => 1, 'amount' => $amount, 'currency' => 'NIO', 'status' => 'pending', 'created_by' => $this->user->id]);
    };
    $create($this->federation, '2025-02-01', '0.10');
    $create($this->federation, '2026-01-31', '0.20');
    $create($this->federation, '2025-01-31', '999.00');
    $create($this->federation, '2026-02-01', '999.00');
    $create(Federation::factory()->create(), '2026-01-01', '999.00');
    $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('budgetAnalytics', null));
    $this->user->givePermissionTo(Permission::findOrCreate('budget.view'));
    $this->get('/dashboard')->assertInertia(fn ($page) => $page
        ->where('budgetAnalytics.from', '2025-02-01')->where('budgetAnalytics.to', '2026-01-31')
        ->has('budgetAnalytics.sets.real.NIO.monthly', 12)
        ->where('budgetAnalytics.sets.real.NIO.monthly.0.pending', '0.10')
        ->where('budgetAnalytics.sets.real.NIO.monthly.11.pending', '0.20')
        ->where('budgetAnalytics.sets.real.NIO.federations.0.amount', '0.30'));
});
