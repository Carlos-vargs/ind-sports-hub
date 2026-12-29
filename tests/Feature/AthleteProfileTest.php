<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\User;
use App\Services\SportsDocuments;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;
use Spatie\Permission\Models\Permission;

test('athlete viewers can consult annual history without identity data or private document metadata', function () {
    Storage::fake('local');
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $athlete = Athlete::factory()->create(['identification_type' => 'identity', 'identity_number' => 'IDENTIDAD-FICTICIA', 'age' => null, 'has_passport' => false, 'from_school_sport' => null, 'status' => 'inactive']);
    $athlete->performances()->create(['year' => 2024, 'national_ranking' => 'Finalista']);
    $athlete->performances()->create(['year' => 2026, 'national_ranking' => '3', 'achievements' => 'Logro ficticio']);
    app(SportsDocuments::class)->save(fn () => $athlete, ['identity' => UploadedFile::fake()->image('identidad.jpg')], $user->id);

    $this->actingAs($user)->get(route('federations.athletes.show', [$athlete->federation_id, $athlete->id]))
        ->assertOk()->assertInertia(fn ($page) => $page
        ->component('Athletes/Show')
        ->where('athlete.status', 'inactive')->where('athlete.age', null)
        ->where('athlete.has_passport', false)->where('athlete.from_school_sport', null)
        ->where('history.0.year', 2026)->where('history.1.year', 2024)
        ->where('history.0.achievements', 'Logro ficticio')
        ->where('identification', null)->where('canUpdate', false)->where('canViewFederation', false)
        ->missing('athlete.identity_number')->missing('athlete.documents')
        ->missing('history.0.recorded_by'));
});

test('athlete profile identification remains behind update permission and download ownership checks', function () {
    Storage::fake('local');
    $user = User::factory()->create();
    $user->givePermissionTo([Permission::findOrCreate('athletes.view'), Permission::findOrCreate('athletes.update')]);
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $athlete = Athlete::factory()->create(['identification_type' => 'identity', 'identity_number' => 'IDENTIDAD-FICTICIA']);
    app(SportsDocuments::class)->save(fn () => $athlete, ['federation_endorsement' => UploadedFile::fake()->image('aval.jpg')], $user->id);
    $document = $athlete->documents()->firstOrFail();
    $this->actingAs($user)->get(route('federations.athletes.show', [$athlete->federation_id, $athlete->id]))
        ->assertInertia(fn ($page) => $page->where('canUpdate', true)
            ->where('identification.identity_number', 'IDENTIDAD-FICTICIA')
            ->where('identification.documents.0.name', 'aval.jpg')
            ->missing('identification.documents.0.path'));
    $this->get(route('federations.athletes.documents.show', [$athlete->federation_id, $athlete->id, $document->id]))->assertDownload('aval.jpg');
});

test('athlete profiles require view permission and the correct federation', function () {
    $athlete = Athlete::factory()->create();
    $otherFederation = Federation::factory()->create();
    $url = route('federations.athletes.show', [$athlete->federation_id, $athlete->id]);
    $this->get($url)->assertRedirect('/login');
    $this->actingAs(User::factory()->create())->get($url)->assertForbidden();
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $this->actingAs($user)->get(route('federations.athletes.show', [$otherFederation->id, $athlete->id]))->assertNotFound();
    $this->get($url)->assertInertia(fn ($page) => $page->has('history', 0));
});

test('athlete directory finds inactive records with server pagination and no identity fields', function () {
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $federation = Federation::factory()->create();
    Athlete::factory()->count(21)->for($federation)->create(['first_name' => 'Andrea', 'last_name' => 'Prueba', 'status' => 'inactive', 'identification_type' => 'identity', 'identity_number' => 'IDENTIDAD-FICTICIA']);
    Athlete::factory()->for($federation)->create(['first_name' => 'Andrea', 'last_name' => 'Prueba', 'status' => 'active']);
    Athlete::factory()->create(['first_name' => 'Andrea', 'last_name' => 'Prueba', 'status' => 'inactive']);
    $url = route('athletes.index', ['search' => 'ANDREA PRUEBA', 'status' => 'inactive', 'federation_id' => $federation->id]);
    $this->actingAs($user)->get($url)->assertInertia(fn ($page) => $page->component('Athletes/Index')
        ->where('athletes.total', 21)->has('athletes.data', 20)
        ->where('athletes.data.0.status', 'inactive')
        ->where('athletes.data.0.federation_id', $federation->id)
        ->missing('athletes.data.0.identity_number')->missing('athletes.data.0.documents')
        ->where('auth.permissions.viewAthletes', true));
    $this->get($url.'&page=2')->assertInertia(fn ($page) => $page->has('athletes.data', 1)->where('athletes.current_page', 2));
    $this->get(route('athletes.index', ['search' => 'No coincide con ningún atleta']))->assertInertia(fn ($page) => $page->has('athletes.data', 0));
});

test('athlete directory enforces consultation permission and validates filters', function () {
    $this->get(route('athletes.index'))->assertRedirect('/login');
    $user = User::factory()->create();
    $this->actingAs($user)->get(route('athletes.index'))->assertForbidden();
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    $this->get(route('athletes.index', ['status' => 'inventado', 'federation_id' => 99999, 'search' => str_repeat('x', 101)]))->assertSessionHasErrors(['status', 'federation_id', 'search']);
});

test('athlete pdf includes full visible history and respects identification access', function (bool $canUpdate) {
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    if ($canUpdate) {
        $user->givePermissionTo(Permission::findOrCreate('athletes.update'));
    }
    $athlete = Athlete::factory()->create(['identification_type' => 'identity', 'identity_number' => 'IDENTIDAD-PDF-FICTICIA', 'has_passport' => false]);
    $user->federations()->attach($athlete->federation_id);
    $athlete->performances()->create(['year' => 2024, 'achievements' => 'Logro PDF ficticio']);
    $athlete->seasons()->create(['federation_id' => $athlete->federation_id, 'year' => 2024, 'status' => 'active']);
    $payload = null;
    View::composer('athletes.record', function ($view) use (&$payload) {
        $payload = $view->getData();
    });
    $response = $this->actingAs($user)->get(route('federations.athletes.pdf', [$athlete->federation_id, $athlete->id]))
        ->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($response->getContent())->toStartWith('%PDF-');
    expect($payload['history'])->toHaveCount(1)->and($payload['seasons'])->toHaveCount(1)
        ->and($payload['athlete'])->not->toHaveKey('identity_number');
    if ($canUpdate) {
        expect($payload['identification']['identity_number'])->toBe('IDENTIDAD-PDF-FICTICIA');
    } else {
        expect($payload['identification'])->toBeNull();
    }
})->with([true, false]);

test('athlete pdf rejects guests missing permissions other federations and mismatched athlete bindings', function () {
    $athlete = Athlete::factory()->create();
    $other = Federation::factory()->create();
    $url = route('federations.athletes.pdf', [$athlete->federation_id, $athlete->id]);
    $this->get($url)->assertRedirect('/login');
    $user = User::factory()->create();
    $user->federations()->attach($athlete->federation_id);
    $this->actingAs($user)->get($url)->assertForbidden();
    $user->givePermissionTo(Permission::findOrCreate('athletes.view'));
    $foreignAthlete = Athlete::factory()->for($other)->create();
    $this->get(route('federations.athletes.pdf', [$other->id, $foreignAthlete->id]))->assertForbidden();
    $user->federations()->attach($other);
    $this->get(route('federations.athletes.pdf', [$other->id, $athlete->id]))->assertNotFound();
});
