<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use Illuminate\Contracts\Foundation\MaintenanceMode;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\Permission\Models\Permission;

function statusUser(array $permissions = ['competitions.view', 'competitions.create', 'competitions.update', 'federations.access-all']): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(array_map(fn ($permission) => Permission::findOrCreate($permission), $permissions));

    return $user;
}

test('missing pages and records render 404 for guests and authenticated visits', function () {
    $this->get('/missing-status-page')->assertNotFound()->assertInertia(fn (Assert $page) => $page->component('Status/Show')->where('variant', 'not-found')->where('auth.user', null));
    $this->actingAs(statusUser())->get('/competitions/999999')->assertNotFound()->assertInertia(fn (Assert $page) => $page->component('Status/Show')->where('variant', 'not-found'));
    $this->withHeaders(['X-Inertia' => 'true', 'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request())])->get('/missing-status-page')->assertNotFound()->assertHeader('X-Inertia', 'true')->assertJsonPath('component', 'Status/Show');
});

test('json error responses remain json without an inertia page', function () {
    $this->getJson('/missing-status-page')->assertNotFound()->assertJsonMissingPath('component');
    $this->actingAs(statusUser([]))->getJson('/competitions')->assertForbidden()->assertJsonMissingPath('component');
    config(['availability.calendar.state' => 'maintenance']);
    $this->actingAs(statusUser())->getJson('/competitions')->assertStatus(503)->assertJsonMissingPath('component');
});

test('authorization and federation isolation take precedence over availability', function () {
    config(['availability.calendar.state' => 'maintenance']);
    $this->get('/competitions')->assertRedirect('/login');
    $this->actingAs(statusUser([]))->get('/competitions')->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'forbidden'));
    $event = Competition::create(['federation_id' => Federation::factory()->create()->id, 'title' => 'Demo', 'scheduled_on' => '2026-10-01']);
    $this->actingAs(statusUser(['competitions.view']))->get(route('competitions.show', $event))->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'forbidden'));
    $this->actingAs(statusUser(['competitions.view', 'federations.access-all']))->post(route('competitions.people.store', $event), [])->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'forbidden'));
});

test('calendar maintenance blocks reads writes and exports without blocking other pages', function () {
    config(['availability.calendar.state' => 'maintenance', 'availability.calendar.message' => 'Actualizando el calendario.']);
    $user = statusUser();
    $federation = Federation::factory()->create();
    $this->actingAs($user)->get('/competitions')->assertStatus(503)->assertHeader('Retry-After', '60')->assertInertia(fn (Assert $page) => $page->where('variant', 'maintenance')->where('description', 'Actualizando el calendario.'));
    $this->post('/competitions', ['federation_id' => $federation->id, 'title' => 'No guardar', 'scheduled_on' => '2026-10-01'])->assertStatus(503);
    expect(Competition::count())->toBe(0);
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Original', 'scheduled_on' => '2026-10-01']);
    $this->patch(route('competitions.update', $event), ['title' => 'Modificado'])->assertStatus(503);
    expect($event->refresh()->title)->toBe('Original');
    $this->post(route('competitions.people.store', $event), ['name' => 'No guardar'])->assertStatus(503);
    $this->get(route('federations.calendar.excel', $federation))->assertStatus(503);
    $this->get(route('federations.calendar.pdf', $federation))->assertStatus(503);
    $this->get('/profile')->assertOk();
    config(['availability.calendar.state' => 'available']);
    $this->get('/competitions')->assertOk();
});

test('disabled functionality is distinct from denied permission and replaces partial reloads', function () {
    config(['availability.calendar.state' => 'disabled']);
    $this->actingAs(statusUser())->withHeaders([
        'X-Inertia' => 'true', 'X-Inertia-Version' => app(HandleInertiaRequests::class)->version(request()), 'X-Inertia-Partial-Component' => 'Competitions/Index', 'X-Inertia-Partial-Data' => 'competitions',
    ])->get('/competitions')->assertForbidden()->assertJsonPath('component', 'Status/Show')->assertJsonPath('props.variant', 'disabled')->assertJsonMissingPath('props.competitions');
});

test('exports can be disabled independently and the parent state takes precedence', function () {
    $federation = Federation::factory()->create();
    config(['availability.calendar-exports.state' => 'disabled']);
    $this->actingAs(statusUser())->get('/competitions')->assertOk()->assertInertia(fn (Assert $page) => $page->where('exportAvailability.state', 'disabled'));
    $this->get(route('federations.calendar.pdf', $federation))->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'disabled'));
    $this->get(route('federations.calendar.excel', $federation))->assertForbidden();
    config(['availability.calendar.state' => 'maintenance']);
    $this->get(route('federations.calendar.pdf', $federation))->assertStatus(503)->assertInertia(fn (Assert $page) => $page->where('variant', 'maintenance'));
    config(['availability.calendar.state' => 'available', 'availability.calendar-exports.state' => 'available']);
    $this->get(route('federations.calendar.excel', $federation))->assertOk()->assertDownload();
});

test('specialized permissions are checked before exposing maintenance', function () {
    $event = Competition::create(['federation_id' => Federation::factory()->create()->id, 'title' => 'Demo', 'scheduled_on' => '2026-10-01']);
    config(['availability.calendar.state' => 'maintenance']);
    $this->actingAs(statusUser())->get(route('competitions.expenses.index', $event))->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'forbidden'));
    $this->post(route('competitions.results.reconcile', [$event, 999]), [])->assertNotFound();
    $this->get(route('federations.calendar.excel', [$event->federation_id, 'include' => ['expenses']]))->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'forbidden'));
    $this->actingAs(statusUser(['competition-expenses.manage', 'federations.access-all']))->post(route('competitions.expenses.batch', $event), [])->assertStatus(503);
});

test('global maintenance view renders without database queries and supports pre-rendering', function () {
    $queries = 0;
    DB::listen(function () use (&$queries) {
        $queries++;
    });
    $html = view('errors.503')->render();
    expect($queries)->toBe(0)->and($html)->toContain('Estamos en mantenimiento')->not->toContain('@vite');
    Route::get('/test-global-maintenance', fn () => abort(503));
    $this->get('/test-global-maintenance')->assertStatus(503)->assertSee('Estamos en mantenimiento')->assertDontSee('data-page');
});

test('connection check is public uncached and does not start a session', function () {
    $this->get('/connection-check')->assertNoContent()->assertHeader('Cache-Control', 'no-store, private')->assertCookieMissing(config('session.cookie'));
});

test('status previews are unavailable outside local development', function () {
    foreach (['not-found', 'maintenance', 'disabled', 'forbidden', 'offline'] as $variant) {
        $this->get('/dev/status/'.$variant)->assertNotFound();
    }
});

test('the actual maintenance middleware serves a standalone page and restores access', function () {
    $maintenance = Mockery::mock(MaintenanceMode::class);
    $active = true;
    $maintenance->shouldReceive('active')->andReturnUsing(function () use (&$active) {
        return $active;
    });
    $maintenance->shouldReceive('data')->andReturn(['status' => 503, 'retry' => 60]);
    $this->app->instance(MaintenanceMode::class, $maintenance);
    $this->get('/login')->assertStatus(503)->assertSee('Estamos en mantenimiento')->assertHeader('Retry-After', '60');
    $this->withHeaders(['X-Inertia' => 'true'])->get('/login')->assertStatus(409)->assertHeader('X-Inertia-Location', url('/login'));
    $this->flushHeaders();
    $this->getJson('/login')->assertStatus(503)->assertJsonMissingPath('component');
    $active = false;
    $this->get('/login')->assertOk();
});

test('guest forbidden responses use the standalone status page', function () {
    Route::get('/test-forbidden-status', fn () => abort(403));
    $this->get('/test-forbidden-status')->assertForbidden()->assertInertia(fn (Assert $page) => $page->where('variant', 'forbidden')->where('auth.user', null));
});

test('unknown urls retain the authenticated shell using the real session guard', function () {
    $user = statusUser();
    $this->withSession([auth()->guard()->getName() => $user->id])
        ->get('/unknown-with-session')->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->where('auth.user.id', $user->id)->where('variant', 'not-found'));
});

test('global maintenance redirects failed inertia writes to a safe get page', function () {
    $maintenance = Mockery::mock(MaintenanceMode::class);
    $maintenance->shouldReceive('active')->andReturn(true);
    $maintenance->shouldReceive('data')->andReturn(['status' => 503, 'retry' => 60]);
    $this->app->instance(MaintenanceMode::class, $maintenance);
    $this->withHeaders(['X-Inertia' => 'true', 'Referer' => url('/competitions/1')])
        ->post('/competitions/1/participation', [])->assertStatus(409)->assertHeader('X-Inertia-Location', url('/competitions/1'));
    $this->withHeader('Referer', 'https://unrelated.example/')
        ->post('/competitions/1/participation', [])->assertStatus(409)->assertHeader('X-Inertia-Location', url('/'));
});
