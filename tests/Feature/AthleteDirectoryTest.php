<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->withoutVite();
    $this->travelTo(now()->setDate(2026, 11, 2)->startOfDay());
    $this->reader = User::factory()->create();
    $this->reader->givePermissionTo([Permission::findOrCreate('athletes.view'), Permission::findOrCreate('federations.access-all')]);
    $this->federation = Federation::factory()->create();
    $this->actingAs($this->reader);
});

function directoryAthlete($test, array $overrides = []): Athlete
{
    $athlete = Athlete::factory()->for($test->federation)->create([
        'first_name' => 'Andrea', 'last_name' => 'Prueba', 'discipline' => 'Atletismo',
        'status' => 'active', 'age' => 22, 'birth_date' => null, 'is_high_performance' => false,
        ...$overrides,
    ]);
    $athlete->created_at = '2026-06-30 23:59:59';
    $athlete->save();

    return $athlete;
}

test('athlete summaries include all filtered pages independently of status', function () {
    foreach (range(1, 21) as $i) {
        directoryAthlete($this, ['status' => 'inactive']);
    }
    $elite = directoryAthlete($this);
    $elite->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 2]);
    directoryAthlete($this, ['first_name' => 'Otro', 'last_name' => 'Nombre', 'discipline' => 'Natación']);
    directoryAthlete($this, ['federation_id' => Federation::factory()->create()->id]);
    $old = directoryAthlete($this);
    $old->created_at = '2026-05-31 23:59:59';
    $old->save();
    $later = directoryAthlete($this);
    $later->created_at = '2026-07-01 06:00:00';
    $later->save();
    $filters = ['search' => ' ANDREA prueba ', 'federation_id' => $this->federation->id, 'from' => '2026-06-01', 'to' => '2026-06-30', 'status' => 'inactive'];
    $counts = ['total' => 22, 'active' => 1, 'inactive' => 21, 'elite' => 1];
    $this->get(route('athletes.index', $filters))->assertOk()->assertInertia(fn ($page) => $page
        ->where('athleteCounts', $counts)->has('athletes.data', 20)->where('athletes.total', 21)
        ->where('filters.search', 'ANDREA prueba')->where('filters.from', '2026-06-01')
        ->missing('athletes.data.0.age')->missing('athletes.data.0.birth_date')->missing('athletes.data.0.created_at')
        ->where('athletes.next_page_url', fn ($url) => str_contains($url, 'from=2026-06-01') && str_contains($url, 'to=2026-06-30') && str_contains($url, 'status=inactive') && str_contains($url, 'federation_id='.$this->federation->id) && str_contains($url, 'search=ANDREA')));
    $this->get(route('athletes.index', [...$filters, 'page' => 2]))->assertInertia(fn ($page) => $page->has('athletes.data', 1)->where('athleteCounts', $counts));
    $this->get(route('athletes.index', [...$filters, 'status' => 'active']))->assertInertia(fn ($page) => $page->has('athletes.data', 1)->where('athletes.data.0.is_elite', true)->where('athleteCounts', $counts));
});

test('athlete registration dates include both complete days and default to no range', function () {
    $first = directoryAthlete($this);
    $first->created_at = '2026-06-01 06:00:00';
    $first->save();
    directoryAthlete($this);
    $old = directoryAthlete($this);
    $old->created_at = '2020-01-01 12:00:00';
    $old->save();
    $this->get(route('athletes.index'))->assertInertia(fn ($page) => $page->where('athleteCounts.total', 3)->where('filters.from', null)->where('filters.to', null));
    $this->get(route('athletes.index', ['from' => '2026-06-01', 'to' => '2026-06-30']))->assertInertia(fn ($page) => $page->has('athletes.data', 2)->where('athleteCounts.total', 2));
    $this->get(route('athletes.index', ['from' => '2026-06-30', 'to' => '2026-06-30']))->assertInertia(fn ($page) => $page->has('athletes.data', 1));
});

test('athlete registration ranges reject malformed incomplete or reversed dates', function () {
    foreach ([['from' => '2026-06-01'], ['to' => '2026-06-30'], ['from' => 'invalid', 'to' => '2026-06-30'], ['from' => '2026-07-01', 'to' => '2026-06-30'], ['from' => '2026-02-30', 'to' => '2026-06-30']] as $filters) {
        $this->getJson(route('athletes.index', $filters))->assertUnprocessable();
    }
});

test('athlete registration filters use inclusive local start and exclusive next midnight', function () {
    foreach (['2026-11-02 05:59:59', '2026-11-02 06:00:00', '2026-11-03 02:00:00', '2026-11-03 05:59:59', '2026-11-03 06:00:00'] as $created) {
        $athlete = directoryAthlete($this);
        $athlete->created_at = $created;
        $athlete->save();
    }
    $this->get(route('athletes.index', ['from' => '2026-11-02', 'to' => '2026-11-02']))
        ->assertInertia(fn ($page) => $page->where('athletes.total', 3)->where('athleteCounts.total', 3));
});

test('elite summaries use the existing scoring rules rather than high performance flags', function () {
    $elite = directoryAthlete($this);
    $elite->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 2]);
    $unknown = directoryAthlete($this, ['age' => null]);
    $unknown->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 2]);
    directoryAthlete($this, ['is_high_performance' => true]);
    $this->get(route('athletes.index'))->assertInertia(fn ($page) => $page->where('athleteCounts.elite', 1)->where('athleteCounts.total', 3));
});

test('athlete counts and federation options cannot expose other federations', function () {
    directoryAthlete($this);
    $outside = directoryAthlete($this, ['federation_id' => Federation::factory()->create()->id]);
    $outside->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 2]);
    $restricted = User::factory()->create();
    $restricted->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $restricted->federations()->attach($this->federation);
    $this->actingAs($restricted)->get(route('athletes.index'))->assertInertia(fn ($page) => $page
        ->where('athleteCounts', ['total' => 1, 'active' => 1, 'inactive' => 0, 'elite' => 0])
        ->has('athletes.data', 1)->has('federations', 1)->where('federations.0.id', $this->federation->id));
    $this->get(route('athletes.index', ['federation_id' => $outside->federation_id]))->assertInertia(fn ($page) => $page->where('athleteCounts.total', 0)->where('athleteCounts.elite', 0)->has('athletes.data', 0));
    $restricted->federations()->detach();
    $this->get(route('athletes.index'))->assertInertia(fn ($page) => $page->has('federations', 0)->where('athleteCounts.total', 0));
});

test('athlete summary batches include elite athletes beyond the first batch without per athlete queries', function () {
    Athlete::factory()->count(500)->for($this->federation)->create(['age' => 22, 'birth_date' => null]);
    $elite = directoryAthlete($this);
    $elite->performances()->create(['year' => 2026, 'scope' => 'international', 'gold_medals' => 2]);
    DB::enableQueryLog();
    $this->get(route('athletes.index'))->assertInertia(fn ($page) => $page->where('athleteCounts.total', 501)->where('athleteCounts.elite', 1)->has('athletes.data', 20));
    $queries = count(DB::getQueryLog());
    DB::disableQueryLog();
    expect($queries)->toBeLessThan(60);
});

test('athlete filters work individually and empty searches return zero summaries', function () {
    directoryAthlete($this);
    directoryAthlete($this, ['status' => 'inactive', 'discipline' => 'Natación', 'first_name' => 'María']);
    directoryAthlete($this, ['federation_id' => Federation::factory()->create()->id]);
    foreach ([['search' => 'natación'], ['status' => 'inactive']] as $filters) {
        $this->get(route('athletes.index', $filters))->assertInertia(fn ($page) => $page->has('athletes.data', 1));
    }
    $this->get(route('athletes.index', ['federation_id' => $this->federation->id]))->assertInertia(fn ($page) => $page->has('athletes.data', 2));
    $this->get(route('athletes.index', ['search' => 'Sin coincidencias']))->assertInertia(fn ($page) => $page->has('athletes.data', 0)->where('athleteCounts', ['total' => 0, 'active' => 0, 'inactive' => 0, 'elite' => 0]));
});
