<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\SportsCategory;
use App\Models\SportsDocument;
use App\Models\User;
use App\Services\SportsDocuments;
use App\Support\DateLimits;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;
use Spatie\Permission\Models\Permission;

beforeEach(fn () => $this->travelTo(Carbon::parse('2026-10-18 12:00:00')));
afterEach(fn () => $this->travelBack());

function athleteFormActor(): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), ['athletes.create', 'athletes.update', 'athletes.view', 'federations.access-all']));

    return $user;
}

function athleteFormData(array $extra = []): array
{
    return [...['first_name' => 'Atleta', 'last_name' => 'Ficticio', 'status' => 'active', 'category_id' => null, 'identification_type' => null], ...$extra];
}

test('age follows birthdays and leap birthdays using the server date', function ($today, $birth, $expected) {
    $this->travelTo(Carbon::parse($today.' 12:00:00'));
    $athlete = new Athlete(['birth_date' => $birth, 'age' => 99]);
    expect($athlete->age)->toBe($expected);
})->with([
    ['2026-10-18', '2000-10-19', 25], ['2026-10-18', '2000-10-18', 26],
    ['2026-10-18', '2000-10-17', 26], ['2025-02-28', '2000-02-29', 24],
    ['2025-03-01', '2000-02-29', 25], ['2024-02-29', '2000-02-29', 24],
]);

test('birth date ignores submitted age and clearing it restores declared age', function () {
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create(['age' => 30, 'birth_date' => null]);
    $this->actingAs(athleteFormActor());
    $url = route('federations.athletes.update', [$federation, $athlete]);
    $this->patch($url, athleteFormData(['birth_date' => '2000-10-18', 'age' => 999]))->assertSessionHasNoErrors();
    expect($athlete->fresh()->age)->toBe(26)->and($athlete->fresh()->getRawOriginal('age'))->toBe(30);
    $this->get(route('federations.athletes.edit', [$federation, $athlete]))->assertInertia(fn ($p) => $p->where('athlete.age', 26)->where('athlete.registered_age', 30));
    $this->patch($url, athleteFormData(['birth_date' => null, 'age' => 30]))->assertSessionHasNoErrors();
    expect($athlete->fresh()->age)->toBe(30);
    $this->post(route('federations.athletes.store', $federation), athleteFormData(['birth_date' => '2000-10-18', 'age' => 120]))->assertSessionHasNoErrors();
    expect(Athlete::latest('id')->first()->getRawOriginal('age'))->toBeNull();
});

test('birth dates round trip through storage profile edit and pdf as civil dates', function ($birth) {
    $federation = Federation::factory()->create();
    $this->actingAs(athleteFormActor());
    $this->post(route('federations.athletes.store', $federation), athleteFormData(['birth_date' => $birth]))->assertSessionHasNoErrors();
    $athlete = Athlete::latest('id')->firstOrFail();
    $this->assertDatabaseHas('athletes', ['id' => $athlete->id, 'birth_date' => $birth]);
    foreach (['show', 'edit'] as $action) {
        $this->get(route('federations.athletes.'.$action, [$federation, $athlete]))
            ->assertInertia(fn ($page) => $page->where('athlete.birth_date', $birth));
    }
    $this->patch(route('federations.athletes.update', [$federation, $athlete]), athleteFormData(['birth_date' => $birth]))->assertSessionHasNoErrors();
    $this->assertDatabaseHas('athletes', ['id' => $athlete->id, 'birth_date' => $birth]);
    $payload = null;
    View::composer('athletes.record', function ($view) use (&$payload) {
        $payload = $view->getData();
    });
    $this->get(route('federations.athletes.pdf', [$federation, $athlete]))->assertOk();
    expect($payload['athlete']['birth_date'])->toBe($birth);
})->with([null, '2000-02-29', '2005-12-22']);

test('birthdays and calendar bounds advance at midnight in Nicaragua', function ($utc, $today, $age) {
    $this->travelTo(Carbon::parse($utc, 'UTC'));
    $athlete = new Athlete(['birth_date' => '2000-11-03']);
    expect($athlete->age)->toBe($age)
        ->and(DateLimits::bounds('birth')['maxDate'])->toBe($today)
        ->and(config('app.timezone'))->toBe('UTC');
})->with([
    ['2026-11-03 02:00:00', '2026-11-02', 25],
    ['2026-11-03 05:59:59', '2026-11-02', 25],
    ['2026-11-03 06:00:00', '2026-11-03', 26],
]);

test('federation and category determine discipline without accepting a user supplied discipline', function () {
    $federation = Federation::factory()->create(['name' => 'Federación ficticia']);
    $category = SportsCategory::firstOrCreateCatalogType($federation->id, ['name' => 'Mayor', 'discipline' => 'Natación']);
    $this->actingAs(athleteFormActor());
    $this->post(route('federations.athletes.store', $federation), athleteFormData(['discipline' => 'Manipulada']))->assertSessionHasNoErrors();
    $athlete = Athlete::firstOrFail();
    expect($athlete->discipline)->toBe($federation->name);
    $url = route('federations.athletes.update', [$federation, $athlete]);
    $this->patch($url, athleteFormData(['category_id' => $category->id]))->assertSessionHasNoErrors();
    expect($athlete->fresh()->discipline)->toBe('Natación');
    $this->patch($url, athleteFormData(['discipline' => 'Otra']))->assertSessionHasNoErrors();
    expect($athlete->fresh()->discipline)->toBe('Natación');
    $foreign = SportsCategory::firstOrCreateCatalogType(Federation::factory()->create()->id, ['name' => 'Ajena', 'discipline' => 'Natación']);
    $this->patch($url, athleteFormData(['category_id' => $foreign->id]))->assertSessionHasErrors('category_id');
});

test('identification and files are optional but a selected identity card requires its number', function () {
    $federation = Federation::factory()->create();
    $this->actingAs(athleteFormActor());
    $this->post(route('federations.athletes.store', $federation), athleteFormData())->assertSessionHasNoErrors();
    $this->post(route('federations.athletes.store', $federation), athleteFormData(['identification_type' => 'identity']))->assertSessionHasErrors('identity_number');
    $this->post(route('federations.athletes.store', $federation), athleteFormData(['identification_type' => 'invented']))->assertSessionHasErrors('identification_type');
});

test('each identification uploads only its own private file and keeps old documents and identity number', function ($type) {
    Storage::fake('local');
    $federation = Federation::factory()->create();
    $actor = athleteFormActor();
    $athlete = Athlete::factory()->for($federation)->create(['identification_type' => 'identity', 'identity_number' => 'CEDULA-FICTICIA', 'has_passport' => false]);
    app(SportsDocuments::class)->save(fn () => $athlete, ['identity' => UploadedFile::fake()->image('anterior.jpg')], $actor->id);
    $old = $athlete->documents()->firstOrFail();
    $this->actingAs($actor)->patch(route('federations.athletes.update', [$federation, $athlete]), athleteFormData([
        'identification_type' => $type, 'identity_number' => $type === 'identity' ? 'CEDULA-FICTICIA' : 'IGNORAR',
        'has_passport' => true, 'documents' => [$type => UploadedFile::fake()->create('identificacion.pdf', 20, 'application/pdf')],
    ]))->assertSessionHasNoErrors();
    expect($athlete->fresh()->identity_number)->toBe('CEDULA-FICTICIA')->and($athlete->fresh()->has_passport)->toBeFalse();
    if ($type !== 'identity') {
        Storage::disk('local')->assertExists($old->path);
    }
    $document = $athlete->documents()->where('type', $type)->firstOrFail();
    $this->get(route('federations.athletes.documents.show', [$federation, $athlete, $document]))->assertDownload('identificacion.pdf');
    $this->get(route('federations.athletes.show', [$federation, $athlete]))->assertInertia(fn ($p) => $p->where('identification.identification_type', $type)->where('identification.identity_number', $type === 'identity' ? 'CEDULA-FICTICIA' : null));
    $this->get(route('federations.athletes.pdf', [$federation, $athlete]))->assertOk()->assertHeader('Content-Type', 'application/pdf');
})->with(array_keys(SportsDocument::IDENTIFICATION_TYPES));

test('identification rejects wrong attachments disguised files and excessive sizes', function () {
    Storage::fake('local');
    $federation = Federation::factory()->create();
    $this->actingAs(athleteFormActor());
    foreach ([UploadedFile::fake()->create('fake.pdf', 1, 'text/html'), UploadedFile::fake()->create('huge.pdf', 10241, 'application/pdf')] as $file) {
        $this->post(route('federations.athletes.store', $federation), athleteFormData(['identification_type' => 'passport', 'documents' => ['passport' => $file]]))->assertSessionHasErrors('documents.passport');
    }
    $this->post(route('federations.athletes.store', $federation), athleteFormData(['identification_type' => 'passport', 'documents' => ['birth_certificate' => UploadedFile::fake()->image('wrong.png')]]))->assertSessionHasErrors('documents.birth_certificate');
    expect(Storage::disk('local')->allFiles())->toBe([]);
});

test('migration recognizes existing identity evidence but never infers passport from the old boolean', function () {
    Storage::fake('local');
    $migration = require database_path('migrations/2026_10_19_010000_add_athlete_identification_and_transfers.php');
    $migration->down();
    $number = Athlete::factory()->create(['identity_number' => 'ANTERIOR']);
    $file = Athlete::factory()->create(['identity_number' => null]);
    $passport = Athlete::factory()->create(['identity_number' => null, 'has_passport' => true]);
    app(SportsDocuments::class)->save(fn () => $file, ['identity' => UploadedFile::fake()->image('anterior.jpg')], athleteFormActor()->id);
    $migration->up();
    expect($number->fresh()->identification_type)->toBe('identity')->and($file->fresh()->identification_type)->toBe('identity')->and($passport->fresh()->identification_type)->toBeNull();
});
