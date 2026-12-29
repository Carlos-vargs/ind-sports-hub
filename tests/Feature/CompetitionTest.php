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

test('competitions persist planning and private evidence', function () {
    Storage::fake('local');
    $user = competitionUser();
    $federation = Federation::factory()->create();
    $this->actingAs($user)->post('/competitions', competitionData($federation, [
        'types' => ['national', 'open'], 'scope' => 'national', 'planning_notes' => 'Plan anual',
    ]))->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    foreach ([UploadedFile::fake()->image('competencia.png'), UploadedFile::fake()->create('pago.pdf', 20, 'application/pdf')] as $file) {
        $this->post(route('competitions.documents.store', $competition), ['document' => $file])->assertSessionHasNoErrors();
    }
    expect($competition->recorded_by)->toBe($user->id)->and($competition->types)->toBe(['national', 'open'])->and($competition->attendance)->toBeNull()->and($competition->documents()->count())->toBe(2);
    $this->get(route('competitions.show', $competition))->assertInertia(fn ($page) => $page->where('competition.federation.id', $federation->id)->where('competition.scheduled_on', '2026-09-29')->where('competition.attendance', null)->has('documents', 2)->missing('competition.documents')->missing('documents.0.path'));
    $this->get(route('competitions.edit', $competition))->assertInertia(fn ($page) => $page->where('competition.planning_notes', 'Plan anual')->missing('documents')->missing('documentTypes')->missing('competition.documents')->missing('documents.0.path'));
    $document = $competition->documents()->where('original_name', 'pago.pdf')->firstOrFail();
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
    $this->actingAs(competitionUser(['competitions.view']))->get($url)->assertInertia(fn ($page) => $page->where('competitions.total', 21)->has('competitions.data', 20)->where('filters.from', '2026-09-01')->where('filters.to', '2026-09-30')->where('competitions.data.0.federation_id', $federation->id));
    $this->get($url.'&page=2')->assertInertia(fn ($page) => $page->has('competitions.data', 1)->where('competitions.current_page', 2));
    $this->get('/competitions?year=bad&month=13')->assertSessionHasErrors(['year', 'month']);
});

test('unknown execution values remain null and updating does not create another competition', function () {
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser())->post('/competitions', competitionData($federation))->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    expect($competition->attendance)->toBeNull()->and($competition->executed_amount)->toBeNull()->and($competition->referee_payment)->toBeNull()->and($competition->types)->toBeNull();
    $this->post(route('competitions.update', $competition), competitionData($federation, ['_method' => 'patch', 'scheduled_on' => '2027-01-15', 'change_reason' => 'Reprogramación de prueba']))->assertSessionHasNoErrors();
    expect(Competition::count())->toBe(1)->and($competition->refresh()->scheduled_on->format('Y-m-d'))->toBe('2027-01-15')->and($competition->ends_on->format('Y-m-d'))->toBe('2027-01-15');
});

test('main activity forms reject attachments and invalid metadata', function () {
    Storage::fake('local');
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser())->post('/competitions', competitionData($federation, [
        'documents' => ['payment_record' => UploadedFile::fake()->create('pago.pdf', 20, 'application/pdf')],
    ]))->assertSessionHasErrors('documents');
    expect(Competition::count())->toBe(0);
    $competition = Competition::create(competitionData($federation));
    $this->patch(route('competitions.update', $competition), competitionData($federation, ['documents' => null]))->assertSessionHasErrors('documents');
    $this->post('/competitions', competitionData($federation, ['attendance' => -1, 'types' => ['invented'], 'scheduled_on' => '2026-02-30', 'federation_id' => 99999]))->assertSessionHasErrors(['attendance', 'types.0', 'scheduled_on', 'federation_id']);
    expect($competition->documents()->count())->toBe(0);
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

test('calendar year filters allow ten past and two future years', function () {
    $this->travelTo(Carbon::parse('2031-10-04 12:00:00'));
    $this->actingAs(competitionUser(['competitions.view']))
        ->get(route('competitions.index'))
        ->assertInertia(fn ($page) => $page->where('currentYear', 2031)->where('filters.from', '2031-01-01')->where('filters.to', '2031-12-31'));
    foreach ([2021, 2030, 2031, 2033] as $year) {
        $this->get(route('competitions.index', ['year' => $year]))
            ->assertSessionHasNoErrors()
            ->assertInertia(fn ($page) => $page->where('filters.from', $year.'-01-01')->where('filters.to', $year.'-12-31'));
    }
    foreach ([2020, 2034] as $year) {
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
    $report = app(FederationCalendarExport::class)->build($federation, '2026-09-01', '2026-09-30', [], 'kime');
    expect($report['sections'][0]['rows'])->toHaveCount(22);
    $this->get(route('competitions.index', ['q' => str_repeat('a', 256)]))->assertSessionHasErrors('q');
    Competition::create(competitionData($federation, ['title' => 'Copa 100%_real!']));
    expect(Competition::titleContains('%_real!')->count())->toBe(1)->and(Competition::titleContains('   ')->count())->toBe(27);
});
