<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\User;
use App\Services\SportsDocuments;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;

function interviewUser(array $permissions): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), $permissions));

    return $user;
}

function interviewFederationData(): array
{
    return ['name' => 'Federación de prueba de entrevistas', 'acronym' => 'FPE', 'headquarters' => 'Managua', 'description' => 'Datos ficticios de prueba.'];
}

function interviewAthleteData(): array
{
    return ['first_name' => 'Atleta', 'last_name' => 'De prueba', 'discipline' => 'Natación', 'category' => '', 'status' => 'active'];
}

test('interview federation data and optional documents persist privately', function () {
    Storage::fake('local');
    $user = interviewUser(['federations.create', 'federations.update']);
    $this->actingAs($user)->post('/federations', [
        ...interviewFederationData(), 'is_olympic' => false,
        'report' => ['year' => 2026, 'national_teams_count' => 0, 'reported_athletes_count' => 12, 'national_events_count' => 3, 'international_events_count' => 2, 'registered_associations_count' => 1, 'annual_trainings_count' => 4, 'high_performance_athletes_count' => 2, 'budget' => '100000 córdobas reportados', 'categories' => 'Juvenil y mayor', 'medals' => 'Dos medallas', 'achievements' => 'Finalista', 'national_ranking' => 'Segundo', 'international_ranking' => 'En clasificación'],
        'documents' => ['legal_personality' => UploadedFile::fake()->create('personeria.pdf', 20, 'application/pdf')],
    ])->assertSessionHasNoErrors();
    $federation = Federation::where('acronym', 'FPE')->firstOrFail();
    expect($federation->is_olympic)->toBeFalse()
        ->and($federation->reports()->first()->national_teams_count)->toBe(0)
        ->and($federation->reports()->first()->recorded_by)->toBe($user->id);
    $document = $federation->documents()->firstOrFail();
    Storage::disk('local')->assertExists($document->path);
    expect($document->uploaded_by)->toBe($user->id);
    $this->get("/federations/{$federation->id}/edit")->assertInertia(fn ($page) => $page
        ->where('federation.report.year', 2026)
        ->where('federation.documents.0.name', 'personeria.pdf')
        ->missing('federation.documents.0.path'));
    $this->get("/federations/{$federation->id}/documents/{$document->id}")->assertOk()->assertDownload('personeria.pdf');
});

test('annual reports preserve unknown values and earlier years', function () {
    $user = interviewUser(['federations.update', 'athletes.update']);
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();
    foreach ([2025, 2026] as $year) {
        $this->actingAs($user)->patch("/federations/{$federation->id}", [...interviewFederationData(), 'report' => ['year' => $year, 'national_events_count' => 2]])->assertSessionHasNoErrors();
        $this->patch("/federations/{$federation->id}/athletes/{$athlete->id}", [...interviewAthleteData(), 'report' => ['year' => $year, 'national_ranking' => (string) $year]])->assertSessionHasNoErrors();
    }
    expect($federation->reports()->count())->toBe(2)
        ->and($federation->reports()->first()->national_teams_count)->toBeNull()
        ->and($federation->refresh()->is_olympic)->toBeNull()
        ->and($athlete->performances()->count())->toBe(2)
        ->and($athlete->refresh()->has_passport)->toBeNull();
    $this->patch("/federations/{$federation->id}/athletes/{$athlete->id}", [...interviewAthleteData(), 'report' => ['year' => 2026, 'national_ranking' => '3']])->assertSessionHasNoErrors();
    expect($athlete->performances()->count())->toBe(2)
        ->and($athlete->performances()->where('year', 2025)->first()->national_ranking)->toBe('2025')
        ->and($athlete->performances()->where('year', 2026)->first()->national_ranking)->toBe('3');
});

test('athlete identification annual performance and endorsement persist with multipart method spoofing', function () {
    Storage::fake('local');
    $user = interviewUser(['athletes.create', 'athletes.update']);
    $federation = Federation::factory()->create();
    $this->actingAs($user)->post("/federations/{$federation->id}/athletes", [
        ...interviewAthleteData(), 'age' => 20, 'department' => 'Managua', 'identity_number' => 'Documento ficticio', 'from_school_sport' => true, 'academy' => 'Academia ficticia', 'has_passport' => false,
        'report' => ['year' => 2026, 'national_ranking' => '1', 'international_ranking' => 'Finalista', 'achievements' => 'Medalla de prueba'],
        'documents' => ['identity' => UploadedFile::fake()->image('cedula.jpg'), 'federation_endorsement' => UploadedFile::fake()->create('aval.pdf', 20, 'application/pdf')],
    ])->assertSessionHasNoErrors();
    $athlete = $federation->athletes()->firstOrFail();
    expect($athlete->age)->toBe(20)->and($athlete->has_passport)->toBeFalse()->and($athlete->from_school_sport)->toBeTrue()->and($athlete->documents()->count())->toBe(2);
    $old = $athlete->documents()->where('type', 'federation_endorsement')->firstOrFail()->path;
    $this->post("/federations/{$federation->id}/athletes/{$athlete->id}", [
        ...interviewAthleteData(), '_method' => 'patch', 'documents' => ['federation_endorsement' => UploadedFile::fake()->create('aval-nuevo.pdf', 20, 'application/pdf')],
    ])->assertSessionHasNoErrors();
    Storage::disk('local')->assertMissing($old);
    expect($athlete->documents()->count())->toBe(2)->and($athlete->performances()->count())->toBe(1);
    $document = $athlete->documents()->where('type', 'federation_endorsement')->firstOrFail();
    $this->get("/federations/{$federation->id}/athletes/{$athlete->id}/documents/{$document->id}")->assertDownload('aval-nuevo.pdf');
});

test('interview fields validate without manufacturing mandatory data', function () {
    $user = interviewUser(['athletes.create', 'federations.create']);
    $federation = Federation::factory()->create();
    $this->actingAs($user)->post("/federations/{$federation->id}/athletes", [
        ...interviewAthleteData(), 'age' => -1, 'department' => 'No existe', 'has_passport' => 'perhaps', 'report' => ['national_ranking' => '2'],
        'documents' => ['medical_record' => UploadedFile::fake()->create('clinico.pdf', 20, 'application/pdf')],
    ])->assertSessionHasErrors(['age', 'department', 'has_passport', 'report.year', 'documents']);
    $this->post('/federations', [...interviewFederationData(), 'report' => ['year' => 2026, 'national_events_count' => -2]])->assertSessionHasErrors('report.national_events_count');
    $this->post("/federations/{$federation->id}/athletes", [...interviewAthleteData(), 'report' => ['year' => null, 'national_ranking' => null, 'international_ranking' => null, 'achievements' => null]])->assertSessionHasNoErrors();
    expect($federation->athletes()->first()->performances()->count())->toBe(0);
});

test('invalid uploads are rejected without changing records or saved documents', function () {
    Storage::fake('local');
    $user = interviewUser(['federations.update']);
    $federation = Federation::factory()->create();
    $this->actingAs($user)->patch("/federations/{$federation->id}", [
        ...interviewFederationData(), 'documents' => ['accounting_records' => UploadedFile::fake()->create('script.pdf', 5, 'text/html')],
    ])->assertSessionHasErrors('documents.accounting_records');
    $this->patch("/federations/{$federation->id}", [
        ...interviewFederationData(), 'documents' => ['accounting_records' => UploadedFile::fake()->create('grande.pdf', 10241, 'application/pdf')],
    ])->assertSessionHasErrors('documents.accounting_records');
    expect($federation->documents()->count())->toBe(0)->and($federation->refresh()->acronym)->not->toBe('FPE');
});

test('private document downloads enforce permission authentication and exact owner', function () {
    Storage::fake('local');
    $user = interviewUser(['federations.update', 'athletes.update']);
    $federation = Federation::factory()->create();
    $other = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();
    $otherAthlete = Athlete::factory()->for($federation)->create();
    app(SportsDocuments::class)->save(fn () => $athlete, ['identity' => UploadedFile::fake()->image('id.jpg')], $user->id);
    $document = $athlete->documents()->firstOrFail();
    $url = "/federations/{$federation->id}/athletes/{$athlete->id}/documents/{$document->id}";
    $this->get($url)->assertRedirect('/login');
    $this->actingAs(User::factory()->create())->get($url)->assertForbidden();
    $this->actingAs($user)->get($url)->assertOk();
    $this->get("/federations/{$other->id}/athletes/{$athlete->id}/documents/{$document->id}")->assertNotFound();
    $this->get("/federations/{$federation->id}/athletes/{$otherAthlete->id}/documents/{$document->id}")->assertNotFound();
    $this->get("/federations/{$federation->id}/documents/{$document->id}")->assertNotFound();
    Storage::disk('local')->delete($document->path);
    $this->get($url)->assertNotFound();
});

test('storage failure rolls back the domain record and any already staged documents', function () {
    Storage::fake('local');
    $user = User::factory()->create();
    $good = UploadedFile::fake()->image('id.jpg');
    $bad = Mockery::mock(UploadedFile::class);
    $bad->shouldReceive('store')->once()->andReturn(false);
    expect(fn () => app(SportsDocuments::class)->save(
        fn () => Athlete::factory()->create(), ['identity' => $good, 'federation_endorsement' => $bad], $user->id,
    ))->toThrow(RuntimeException::class);
    expect(Athlete::count())->toBe(0)->and(Storage::disk('local')->allFiles())->toBe([]);
});
