<?php

use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Services\FederationCalendarExport;
use App\Services\ReportBranding;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Carbon;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->travelTo(Carbon::parse('2026-10-18 12:00:00'));
    $this->federation = Federation::factory()->create();
    $user = User::factory()->create();
    foreach (['competitions.view', 'federations.access-all'] as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission));
    }
    $this->actingAs($user);
});

afterEach(function () {
    $this->travelBack();
});

test('calendar defaults to the current year and normalizes old links', function () {
    foreach ([
        [[], '2026-01-01', '2026-12-31'],
        [['year' => 2028], '2028-01-01', '2028-12-31'],
        [['year' => 2028, 'month' => 2], '2028-02-01', '2028-02-29'],
        [['month' => 4], '2026-04-01', '2026-04-30'],
        [['from' => '2026-12-28', 'to' => '2027-01-03', 'year' => 'invalid', 'month' => 99], '2026-12-28', '2027-01-03'],
    ] as [$query, $from, $to]) {
        $this->get(route('competitions.index', $query))->assertOk()
            ->assertInertia(fn ($page) => $page->where('filters.from', $from)->where('filters.to', $to)->missing('filters.year')->missing('filters.month'));
    }
});

test('calendar returns a numeric federation filter from url parameters for export selection', function () {
    $this->get(route('competitions.index', ['federation_id' => (string) $this->federation->id]))->assertOk()
        ->assertInertia(fn ($page) => $page->where('filters.federation_id', $this->federation->id)
            ->where('federations.0.id', $this->federation->id));
    $this->get(route('competitions.index'))->assertOk()
        ->assertInertia(fn ($page) => $page->where('filters.federation_id', null));
});

test('calendar and downloads enforce the same complete and bounded range', function (array $query, array $errors) {
    foreach ([route('competitions.index'), route('federations.calendar.excel', $this->federation), route('federations.calendar.pdf', $this->federation)] as $url) {
        $this->from(route('competitions.index'))->get($url.'?'.http_build_query($query))
            ->assertRedirect(route('competitions.index'))->assertSessionHasErrors($errors);
    }
})->with([
    [['from' => '2026-01-01'], ['to']],
    [['to' => '2026-12-31'], ['from']],
    [['from' => '', 'to' => ''], ['from', 'to']],
    [['from' => '2026-10-10', 'to' => '2026-10-09'], ['to']],
    [['from' => '18/10/2026', 'to' => '2026-12-31'], ['from']],
    [['from' => '2026-02-30', 'to' => '2026-12-31'], ['from']],
    [['from' => '2015-12-31', 'to' => '2026-12-31'], ['from']],
    [['from' => '2026-01-01', 'to' => '2029-01-01'], ['to']],
]);

test('date overlap and pending years match the listing spreadsheet and pdf', function () {
    $federation = $this->federation;
    $create = fn ($title, $from, $to = null) => Competition::create(['federation_id' => $federation->id, 'title' => $title, 'scheduled_on' => $from, 'ends_on' => $to]);
    $create('Cruza ambos extremos', '2026-12-01', '2027-02-01');
    $create('Termina al inicio', '2026-12-20', '2026-12-28');
    $create('Comienza al final', '2027-01-03', '2027-01-05');
    $oneDay = $create('Un día sin fin', '2026-12-30');
    Competition::whereKey($oneDay->id)->update(['ends_on' => null]);
    $create('Anterior excluida', '2026-12-27');
    $create('Posterior excluida', '2027-01-04');
    Competition::create(['federation_id' => Federation::factory()->create()->id, 'title' => 'Ajena excluida', 'scheduled_on' => '2027-01-01']);
    foreach ([2025, 2026, 2027, 2028] as $year) {
        Competition::create(['federation_id' => $federation->id, 'title' => 'Pendiente '.$year, 'calendar_year' => $year, 'date_precision' => 'unknown']);
    }
    $query = ['from' => '2026-12-28', 'to' => '2027-01-03', 'federation_id' => $federation->id];
    $this->get(route('competitions.index', $query))->assertInertia(fn ($page) => $page->where('competitions.total', 4)->where('pending.total', 2));
    $this->get(route('competitions.index', [...$query, 'from' => '2026-12-30', 'to' => '2026-12-30']))->assertInertia(fn ($page) => $page->where('competitions.total', 2)->where('pending.total', 1));
    $report = app(FederationCalendarExport::class)->build($federation, $query['from'], $query['to'], []);
    $expected = ['Comienza al final', 'Cruza ambos extremos', 'Pendiente 2026', 'Pendiente 2027', 'Termina al inicio', 'Un día sin fin'];
    expect(collect($report['sections'][0]['rows'])->pluck(0)->sort()->values()->all())->toBe($expected);
    $book = app(FederationCalendarExport::class)->excel($federation, $report);
    expect($book->getActiveSheet()->getCell('A4')->getValue())->toBe('Período: 28/12/2026 – 03/01/2027');
    $sheetTitles = [];
    for ($row = 8; $row <= $book->getActiveSheet()->getHighestDataRow(); $row++) {
        $sheetTitles[] = $book->getActiveSheet()->getCell('A'.$row)->getValue();
    }
    sort($sheetTitles);
    expect($sheetTitles)->toBe($expected);
    $book->disconnectWorksheets();
    $html = view('federations.calendar', ['federation' => $federation, 'report' => $report, 'brandImages' => app(ReportBranding::class)->images($federation)])->render();
    foreach ($expected as $title) {
        expect($html)->toContain($title);
    }
    expect($html)->toContain('28/12/2026 – 03/01/2027')->not->toContain('Anterior excluida')->not->toContain('Posterior excluida')->not->toContain('Ajena excluida');
    foreach (['excel', 'pdf'] as $format) {
        $response = $this->get(route('federations.calendar.'.$format, [$federation, ...$query]))->assertOk();
        expect($response->headers->get('Content-Disposition'))->toContain('2026-12-28-a-2027-01-03');
    }
    expect(Competition::where('federation_id', $federation->id)->inPeriod(2026, 12)->count())->toBe(5);
});

test('pagination keeps the canonical range name federation and other page', function () {
    for ($i = 0; $i < 21; $i++) {
        Competition::create(['federation_id' => $this->federation->id, 'title' => 'Buscar '.$i, 'scheduled_on' => '2027-01-01']);
        Competition::create(['federation_id' => $this->federation->id, 'title' => 'Buscar pendiente '.$i, 'calendar_year' => 2026, 'date_precision' => 'unknown']);
    }
    Competition::create(['federation_id' => $this->federation->id, 'title' => 'No coincide', 'scheduled_on' => '2027-01-01']);
    $query = ['from' => '2026-12-28', 'to' => '2027-01-03', 'q' => 'Buscar', 'federation_id' => $this->federation->id, 'page' => 2, 'pending_page' => 1];
    $response = $this->get(route('competitions.index', $query))->assertInertia(fn ($page) => $page->where('competitions.total', 21)->has('competitions.data', 1)->where('pending.total', 21)->has('pending.data', 20));
    $props = $response->viewData('page')['props'];
    foreach (['competitions' => 'prev_page_url', 'pending' => 'next_page_url'] as $list => $link) {
        parse_str(parse_url($props[$list][$link], PHP_URL_QUERY), $params);
        expect($params)->toMatchArray(['from' => $query['from'], 'to' => $query['to'], 'q' => 'Buscar', 'federation_id' => (string) $this->federation->id])
            ->not->toHaveKey('year')->not->toHaveKey('month');
        expect($params['page'])->toBe($list === 'competitions' ? '1' : '2')
            ->and($params['pending_page'])->toBe($list === 'competitions' ? '1' : '2');
    }
    $this->get(route('competitions.index', [...$query, 'page' => 1, 'pending_page' => 2]))->assertInertia(fn ($page) => $page->has('competitions.data', 20)->has('pending.data', 1));
});

test('activity counts cover all filtered pages and unknown dates and respect federation scope', function () {
    $create = fn (array $data) => Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa ficticia', 'scheduled_on' => '2026-06-15', ...$data]);
    foreach (['pending' => 2, 'planned' => 3, 'completed' => 23, 'suspended' => 1, 'cancelled' => 2] as $status => $count) {
        for ($i = 0; $i < $count; $i++) {
            $create(['status' => $status]);
        }
        $create(['status' => $status, 'scheduled_on' => null, 'calendar_year' => 2026, 'date_precision' => 'unknown']);
    }
    $create(['status' => 'completed', 'scheduled_on' => '2026-05-31', 'ends_on' => '2026-06-01']);
    $create(['title' => 'Otra actividad', 'status' => 'planned']);
    $create(['scheduled_on' => '2026-07-01', 'status' => 'completed']);
    $create(['scheduled_on' => null, 'calendar_year' => 2025, 'date_precision' => 'unknown']);
    $other = Federation::factory()->create();
    $create(['federation_id' => $other->id, 'status' => 'completed']);
    $query = ['from' => '2026-06-01', 'to' => '2026-06-30', 'q' => 'Copa'];
    $expected = ['pending' => 3, 'planned' => 4, 'completed' => 25, 'suspended' => 2, 'cancelled' => 3, 'total' => 37];
    foreach ([1, 2] as $page) {
        $response = $this->get(route('competitions.index', [...$query, 'federation_id' => (string) $this->federation->id, 'page' => $page]))->assertOk()
            ->assertInertia(fn ($assert) => $assert->where('activityCounts', $expected)->where('competitions.total', 32)->where('pending.total', 5));
        foreach ($response->viewData('page')['props']['activityCounts'] as $count) {
            expect($count)->toBeInt();
        }
    }
    $this->get(route('competitions.index', $query))->assertInertia(fn ($page) => $page->where('activityCounts.total', 38)->where('activityCounts.completed', 26));
    $this->seed(UseCaseRoleSeeder::class);
    $this->actingAs(eventUser('Encargado de federación', $this->federation));
    $this->get(route('competitions.index', $query))->assertInertia(fn ($page) => $page->where('activityCounts', $expected));
    $this->get(route('competitions.index', [...$query, 'federation_id' => $other->id]))->assertInertia(fn ($page) => $page->where('filters.federation_id', null)->where('activityCounts', $expected));
    $this->get(route('competitions.index', [...$query, 'q' => 'No coincide']))->assertInertia(fn ($page) => $page->where('activityCounts', ['pending' => 0, 'planned' => 0, 'completed' => 0, 'suspended' => 0, 'cancelled' => 0, 'total' => 0]));
});

test('calendar compares the same dates one year earlier within the authorized search scope', function () {
    $create = fn (array $data) => Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa comparativa', 'status' => 'completed', ...$data]);
    $create(['scheduled_on' => '2026-06-15']);
    $create(['scheduled_on' => '2025-06-15']);
    $create(['scheduled_on' => '2025-05-31', 'ends_on' => '2025-06-01']);
    $create(['scheduled_on' => null, 'calendar_year' => 2025, 'status' => 'planned']);
    $create(['scheduled_on' => '2025-07-01']);
    $create(['scheduled_on' => '2025-06-15', 'title' => 'Otro nombre']);
    $other = Federation::factory()->create();
    $create(['scheduled_on' => '2025-06-15', 'federation_id' => $other->id]);
    $query = ['from' => '2026-06-01', 'to' => '2026-06-30', 'q' => 'Copa', 'federation_id' => $this->federation->id];
    $expected = ['pending' => 0, 'planned' => 1, 'completed' => 2, 'suspended' => 0, 'cancelled' => 0, 'total' => 3];
    foreach ([1, 2] as $page) {
        $this->get(route('competitions.index', [...$query, 'page' => $page]))->assertOk()->assertInertia(fn ($assert) => $assert
            ->where('activityCounts.total', 1)->where('activityComparison.from', '2025-06-01')->where('activityComparison.to', '2025-06-30')->where('activityComparison.counts', $expected));
    }
    $this->get(route('competitions.index', ['from' => '2026-06-01', 'to' => '2026-06-30', 'q' => 'Copa']))
        ->assertInertia(fn ($page) => $page->where('activityComparison.counts.total', 4));
    $this->seed(UseCaseRoleSeeder::class);
    $this->actingAs(eventUser('Encargado de federación', $this->federation));
    $this->get(route('competitions.index', ['from' => '2026-06-01', 'to' => '2026-06-30', 'q' => 'Copa']))
        ->assertInertia(fn ($page) => $page->where('activityComparison.counts', $expected));
    $this->get(route('competitions.index', [...$query, 'federation_id' => $other->id]))
        ->assertInertia(fn ($page) => $page->where('filters.federation_id', null)->where('activityComparison.counts', $expected));
});

test('calendar comparison shifts years without overflowing leap days or clamping historical dates', function () {
    foreach ([
        ['2026-01-01', '2026-12-31', '2025-01-01', '2025-12-31'],
        ['2024-02-29', '2024-03-01', '2023-02-28', '2023-03-01'],
        ['2026-12-28', '2027-01-03', '2025-12-28', '2026-01-03'],
        ['2016-01-01', '2016-12-31', '2015-01-01', '2015-12-31'],
    ] as [$from, $to, $previousFrom, $previousTo]) {
        $this->get(route('competitions.index', compact('from', 'to')))->assertOk()->assertInertia(fn ($page) => $page
            ->where('activityComparison.from', $previousFrom)->where('activityComparison.to', $previousTo)
            ->where('activityComparison.counts', ['pending' => 0, 'planned' => 0, 'completed' => 0, 'suspended' => 0, 'cancelled' => 0, 'total' => 0]));
    }
});

test('status filters dated pending counts comparison and both pagination links', function () {
    foreach (array_keys(Competition::STATUSES) as $status) {
        for ($i = 0; $i < 21; $i++) {
            Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa estado', 'status' => $status, 'scheduled_on' => '2026-06-15']);
            Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa estado', 'status' => $status, 'scheduled_on' => null, 'calendar_year' => 2026]);
        }
        Competition::create(['federation_id' => $this->federation->id, 'title' => 'Copa estado', 'status' => $status, 'scheduled_on' => '2025-06-15']);
        Competition::create(['federation_id' => $this->federation->id, 'title' => 'Otra actividad', 'status' => $status, 'scheduled_on' => '2026-06-15']);
    }
    $query = ['from' => '2026-06-01', 'to' => '2026-06-30', 'q' => 'Copa', 'federation_id' => $this->federation->id];
    foreach (array_keys(Competition::STATUSES) as $status) {
        $this->get(route('competitions.index', [...$query, 'status' => $status]))->assertOk()->assertInertia(fn ($page) => $page
            ->where('filters.status', $status)->where('competitions.total', 21)->where('pending.total', 21)
            ->where('competitions.data.0.status', $status)->where('pending.data.0.status', $status)
            ->where('activityCounts.total', 42)->where('activityCounts.'.$status, 42)
            ->where('activityComparison.counts.total', 1)->where('activityComparison.counts.'.$status, 1)
            ->where('competitions.next_page_url', fn ($url) => str_contains($url, 'status='.$status))
            ->where('pending.next_page_url', fn ($url) => str_contains($url, 'status='.$status)));
        $this->get(route('competitions.index', [...$query, 'status' => $status, 'page' => 2, 'pending_page' => 2]))->assertInertia(fn ($page) => $page->where('activityCounts.total', 42)->has('competitions.data', 1)->has('pending.data', 1));
    }
    $this->get(route('competitions.index', $query))->assertInertia(fn ($page) => $page->where('filters.status', null)->where('activityCounts.total', 210)->where('activityComparison.counts.total', 5));
    $this->get(route('competitions.index', [...$query, 'status' => 'invented']))->assertSessionHasErrors('status');
});

test('limited users ignore federation filters and keep all assigned federations in scope', function () {
    $this->seed(UseCaseRoleSeeder::class);
    $second = Federation::factory()->create();
    $foreign = Federation::factory()->create();
    foreach ([$this->federation, $second, $foreign] as $federation) {
        Competition::create(['federation_id' => $federation->id, 'title' => 'Actividad visible', 'scheduled_on' => '2026-06-15', 'status' => 'completed']);
    }
    $user = eventUser('Encargado de federación', $this->federation);
    $user->federations()->attach($second);
    $this->actingAs($user);
    foreach ([$foreign->id, $this->federation->id, 'invalid'] as $id) {
        $this->get(route('competitions.index', ['year' => 2026, 'status' => 'completed', 'federation_id' => $id]))->assertOk()->assertInertia(fn ($page) => $page
            ->where('auth.permissions.accessAllFederations', false)->where('filters.federation_id', null)
            ->where('activityCounts.total', 2)->where('competitions.total', 2)->has('federations', 2)
            ->where('competitions.data', fn ($data) => collect($data)->pluck('federation_id')->sort()->values()->all() === collect([$this->federation->id, $second->id])->sort()->values()->all()));
    }
});
