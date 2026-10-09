<?php

use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Services\FederationCalendarExport;
use App\Services\SportsDocuments;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;

function competitionUser(array $permissions = ['competitions.view', 'competitions.create', 'competitions.update', 'competition-expenses.view', 'competition-expenses.manage']): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $user->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), $permissions));

    return $user;
}

function competitionData(Federation $federation, array $extra = []): array
{
    return [...['federation_id' => $federation->id, 'title' => 'Competencia ficticia de prueba', 'scheduled_on' => '2026-09-29'], ...$extra];
}

test('competitions persist planning execution and private evidence', function () {
    Storage::fake('local');
    $user = competitionUser();
    $federation = Federation::factory()->create();
    $this->actingAs($user)->post('/competitions', competitionData($federation, [
        'types' => ['national', 'open'], 'planning_notes' => 'Plan anual', 'change_reason' => 'Mandato informado',
        'results' => 'Resultados declarados', 'attendance' => 0, 'executed_amount' => '1000.50', 'referee_payment' => '0.00',
        'documents' => ['photograph' => UploadedFile::fake()->image('competencia.png'), 'payment_record' => UploadedFile::fake()->create('pago.pdf', 20, 'application/pdf')],
    ]))->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    expect($competition->recorded_by)->toBe($user->id)->and($competition->types)->toBe(['national', 'open'])->and($competition->attendance)->toBe(0)->and($competition->documents()->count())->toBe(2);
    $this->get(route('competitions.show', $competition))->assertInertia(fn ($page) => $page->where('competition.federation.id', $federation->id)->where('competition.scheduled_on', '2026-09-29')->where('competition.attendance', 0)->has('documents', 2)->missing('competition.documents')->missing('documents.0.path'));
    $this->get(route('competitions.edit', $competition))->assertInertia(fn ($page) => $page->where('competition.results', 'Resultados declarados')->has('documents', 2)->missing('competition.documents')->missing('documents.0.path'));
    $document = $competition->documents()->where('type', 'payment_record')->firstOrFail();
    Storage::disk('local')->assertExists($document->path);
    $this->get(route('competitions.documents.show', [$competition, $document]))->assertDownload('pago.pdf')->assertHeader('X-Content-Type-Options', 'nosniff');
});

test('calendar filters by year month and federation with server pagination', function () {
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    Competition::create(competitionData($federation, ['scheduled_on' => '2025-09-01']));
    Competition::create(competitionData($other));
    Competition::create(competitionData($federation, ['scheduled_on' => '2026-10-01']));
    for ($i = 0; $i < 21; $i++) {
        Competition::create(competitionData($federation));
    }
    $url = route('competitions.index', ['year' => 2026, 'month' => 9, 'federation_id' => $federation->id]);
    $this->actingAs(competitionUser(['competitions.view']))->get($url)->assertInertia(fn ($page) => $page->where('competitions.total', 21)->has('competitions.data', 20)->where('filters.year', 2026)->where('filters.month', 9)->where('competitions.data.0.federation_id', $federation->id));
    $this->get($url.'&page=2')->assertInertia(fn ($page) => $page->has('competitions.data', 1)->where('competitions.current_page', 2));
    $this->get('/competitions?year=bad&month=13')->assertSessionHasErrors(['year', 'month']);
});

test('unknown execution values remain null and updating does not create another competition', function () {
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser())->post('/competitions', competitionData($federation))->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    expect($competition->attendance)->toBeNull()->and($competition->executed_amount)->toBeNull()->and($competition->referee_payment)->toBeNull()->and($competition->types)->toBeNull();
    $this->post(route('competitions.update', $competition), competitionData($federation, ['_method' => 'patch', 'scheduled_on' => '2027-01-15', 'change_reason' => 'Reprogramación de prueba', 'results' => 'Resultado actualizado']))->assertSessionHasNoErrors();
    expect(Competition::count())->toBe(1)->and($competition->refresh()->scheduled_on->format('Y-m-d'))->toBe('2027-01-15')->and($competition->results)->toBe('Resultado actualizado');
});

test('competition files replace atomically and reject invalid photographs and metadata', function () {
    Storage::fake('local');
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser())->post('/competitions', competitionData($federation, ['documents' => ['payment_record' => UploadedFile::fake()->create('pago.pdf', 20, 'application/pdf')]]))->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    $oldPath = $competition->documents()->first()->path;
    $this->post(route('competitions.update', $competition), competitionData($federation, ['_method' => 'patch', 'documents' => ['payment_record' => UploadedFile::fake()->image('nuevo.png')]]))->assertSessionHasNoErrors();
    Storage::disk('local')->assertMissing($oldPath);
    expect($competition->documents()->count())->toBe(1);
    $this->post('/competitions', competitionData($federation, ['documents' => ['photograph' => UploadedFile::fake()->create('foto.pdf', 20, 'application/pdf')]]))->assertSessionHasErrors('documents.photograph');
    $this->post('/competitions', competitionData($federation, ['attendance' => -1, 'types' => ['invented'], 'scheduled_on' => '2026-02-30', 'federation_id' => 99999]))->assertSessionHasErrors(['attendance', 'types.0', 'scheduled_on', 'federation_id']);
    $this->post('/competitions', competitionData($federation, ['documents' => ['approval' => UploadedFile::fake()->image('no.png')]]))->assertSessionHasErrors('documents');
    expect(Competition::count())->toBe(1);
});

test('competitions enforce authentication and separate view create update permissions', function () {
    $competition = Competition::create(competitionData(Federation::factory()->create()));
    $this->get('/competitions')->assertRedirect('/login');
    $this->actingAs(User::factory()->create())->get('/competitions')->assertForbidden();
    $viewer = competitionUser(['competitions.view']);
    $this->actingAs($viewer)->get(route('competitions.show', $competition))->assertOk();
    $this->get('/competitions/create')->assertForbidden();
    $this->post('/competitions', competitionData($competition->federation))->assertForbidden();
    $this->get(route('competitions.edit', $competition))->assertForbidden();
    $this->patch(route('competitions.update', $competition), competitionData($competition->federation))->assertForbidden();
});

test('competition evidence requires update permission and exact document owner', function () {
    Storage::fake('local');
    $competition = Competition::create(competitionData(Federation::factory()->create()));
    $other = Competition::create(competitionData(Federation::factory()->create()));
    $user = competitionUser();
    app(SportsDocuments::class)->save(fn () => $competition, ['payment_record' => UploadedFile::fake()->image('pago.png')], $user->id);
    $doc = $competition->documents()->firstOrFail();
    $url = route('competitions.documents.show', [$competition, $doc]);
    $this->get($url)->assertRedirect('/login');
    $this->actingAs(competitionUser(['competitions.view']))->get($url)->assertForbidden();
    $this->get(route('competitions.show', $competition))->assertInertia(fn ($page) => $page->has('documents', 0)->missing('competition.documents'));
    $this->actingAs($user)->get(route('competitions.documents.show', [$other, $doc]))->assertNotFound();
    $this->get($url)->assertOk();
    Storage::disk('local')->delete($doc->path);
    $this->get($url)->assertNotFound();
});

test('calendar year filters stop at the current year', function () {
    $this->travelTo(Carbon::parse('2031-10-04 12:00:00'));
    $this->actingAs(competitionUser(['competitions.view']))
        ->get(route('competitions.index'))
        ->assertInertia(fn ($page) => $page->where('currentYear', 2031)->where('filters.year', 2031));
    foreach ([1900, 2030, 2031] as $year) {
        $this->get(route('competitions.index', ['year' => $year]))
            ->assertSessionHasNoErrors()
            ->assertInertia(fn ($page) => $page->where('filters.year', $year));
    }
    foreach ([1899, 2032] as $year) {
        $this->from(route('competitions.index'))->get(route('competitions.index', ['year' => $year]))
            ->assertRedirect(route('competitions.index'))->assertSessionHasErrors('year');
    }
    $this->travelBack();
});

test('calendar name search filters dated pending and exported events with pagination', function () {
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    for ($i = 0; $i < 21; $i++) {
        Competition::create(competitionData($federation, ['title' => 'Copa Kime '.$i]));
    }
    Competition::create(competitionData($federation, ['title' => 'Otro campeonato']));
    Competition::create(competitionData($other, ['title' => 'Copa Kime ajena']));
    Competition::create(competitionData($federation, ['title' => 'Copa Kime sin fecha', 'scheduled_on' => null, 'calendar_year' => 2026]));
    Competition::create(competitionData($federation, ['title' => 'Otra actividad pendiente', 'scheduled_on' => null, 'calendar_year' => 2026]));
    Competition::create(competitionData($federation, ['title' => 'Copa Kime otro mes', 'scheduled_on' => '2026-10-01']));
    $url = route('competitions.index', ['year' => 2026, 'month' => 9, 'federation_id' => $federation->id, 'q' => '  kIME  ']);
    $this->actingAs(competitionUser(['competitions.view']))->get($url)->assertInertia(fn ($page) => $page->where('filters.q', 'kIME')->where('competitions.total', 21)->has('competitions.data', 20)->where('pending.total', 1)->where('pending.data.0.title', 'Copa Kime sin fecha')->where('competitions.next_page_url', fn ($url) => str_contains($url, 'q=')));
    $this->get($url.'&page=2')->assertInertia(fn ($page) => $page->has('competitions.data', 1));
    $report = app(FederationCalendarExport::class)->build($federation, 2026, 9, [], 'kime');
    expect($report['sections'][0]['rows'])->toHaveCount(22);
    $this->get(route('competitions.index', ['q' => str_repeat('a', 256)]))->assertSessionHasErrors('q');
    Competition::create(competitionData($federation, ['title' => 'Copa 100%_real!']));
    expect(Competition::titleContains('%_real!')->count())->toBe(1)->and(Competition::titleContains('   ')->count())->toBe(27);
});
