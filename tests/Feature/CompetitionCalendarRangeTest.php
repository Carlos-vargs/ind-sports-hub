<?php

use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Services\FederationCalendarExport;
use App\Services\ReportBranding;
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
    expect($book->getActiveSheet()->getCell('B3')->getValue())->toBe('28/12/2026 – 03/01/2027');
    $sheetTitles = [];
    for ($row = 7; $row <= $book->getActiveSheet()->getHighestDataRow(); $row++) {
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
