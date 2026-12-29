<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\User;
use App\Services\AthleteHistory;
use App\Services\AthleteTransfer;
use App\Services\FederationAnnualReport;
use App\Services\SportsDocuments;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;

beforeEach(fn () => $this->travelTo(Carbon::parse('2026-10-18 12:00:00')));
afterEach(fn () => $this->travelBack());

test('transfers use the institutional calendar date while audit timestamps stay UTC', function () {
    $this->travelTo(Carbon::parse('2027-01-01 02:00:00', 'UTC'));
    $actor = transferActor();
    $athlete = Athlete::factory()->create();
    $destination = Federation::factory()->create();
    app(AthleteTransfer::class)->transfer($athlete->id, $athlete->federation_id, $destination->id, $actor->id, null);
    $this->assertDatabaseHas('athlete_transfers', ['athlete_id' => $athlete->id, 'transferred_on' => '2026-12-31', 'created_at' => '2027-01-01 02:00:00']);
    $this->assertDatabaseHas('athlete_seasons', ['athlete_id' => $athlete->id, 'federation_id' => $destination->id, 'year' => 2026]);
});

function transferActor(array $permissions = ['athletes.view', 'athletes.update', 'federations.access-all']): User
{
    $actor = User::factory()->create();
    $actor->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), $permissions));

    return $actor;
}

function transferFixture(): array
{
    $origin = Federation::factory()->create();
    $destination = Federation::factory()->create();
    $athlete = Athlete::factory()->for($origin)->create(['status' => 'active', 'is_high_performance' => true]);
    $team = NationalTeam::create(['federation_id' => $origin->id, 'name' => 'Selección ficticia', 'kind' => 'selection']);
    $membership = $team->memberships()->create(['athlete_id' => $athlete->id, 'joined_on' => '2026-01-01']);

    return [$origin, $destination, $athlete, $membership];
}

test('transfer closes origin memberships preserves historical ownership and audits the move', function () {
    Storage::fake('local');
    [$origin, $destination, $athlete, $membership] = transferFixture();
    $actor = transferActor();
    app(AthleteHistory::class)->current($athlete, $actor->id);
    $achievement = $athlete->performances()->create(['federation_id' => $origin->id, 'year' => 2026, 'achievements' => 'Logro anterior']);
    app(SportsDocuments::class)->save(fn () => $athlete, ['identity' => UploadedFile::fake()->image('identidad.jpg')], $actor->id);
    $document = $athlete->documents()->firstOrFail();
    $this->actingAs($actor)->post(route('federations.athletes.transfer', [$origin, $athlete]), ['destination_federation_id' => $destination->id, 'notes' => 'Traslado ficticio'])
        ->assertSessionHasNoErrors()->assertRedirect(route('federations.athletes.show', [$destination, $athlete]));
    expect($athlete->fresh()->federation_id)->toBe($destination->id)->and($athlete->fresh()->category_id)->toBeNull()
        ->and($athlete->fresh()->discipline)->toBe($destination->name)->and($athlete->fresh()->status)->toBe('active')->and($athlete->fresh()->is_high_performance)->toBeTrue()
        ->and($membership->fresh()->left_on->toDateString())->toBe('2026-10-18')->and($achievement->fresh()->federation_id)->toBe($origin->id);
    $this->assertDatabaseHas('athlete_transfers', ['athlete_id' => $athlete->id, 'origin_federation_id' => $origin->id, 'destination_federation_id' => $destination->id, 'recorded_by' => $actor->id, 'transferred_on' => '2026-10-18', 'notes' => 'Traslado ficticio']);
    expect(app(FederationAnnualReport::class)->build($origin, 2026)['inactive_athletes_count'])->toBe(1)
        ->and(app(FederationAnnualReport::class)->build($destination, 2026)['active_athletes_count'])->toBe(1);
    $this->get(route('federations.athletes.documents.show', [$destination, $athlete, $document]))->assertDownload('identidad.jpg');
    $this->get(route('federations.athletes.edit', [$origin, $athlete]))->assertNotFound();
    $this->patch(route('federations.athletes.performances.update', [$destination, $athlete, $achievement]), ['year' => 2026, 'achievements' => 'No reubicar'])->assertForbidden();
    expect($achievement->fresh()->federation_id)->toBe($origin->id);
    $originUser = transferActor(['athletes.update', 'athletes.view']);
    $originUser->federations()->attach($origin);
    $this->actingAs($originUser)->get(route('federations.athletes.show', [$destination, $athlete]))->assertForbidden();
});

test('only administrators with editing and global scope can transfer athletes', function ($permissions) {
    [$origin, $destination, $athlete] = transferFixture();
    $actor = transferActor($permissions);
    $actor->federations()->attach([$origin->id, $destination->id]);
    $this->actingAs($actor)->post(route('federations.athletes.transfer', [$origin, $athlete]), ['destination_federation_id' => $destination->id])->assertForbidden();
    expect($athlete->fresh()->federation_id)->toBe($origin->id)->and(DB::table('athlete_transfers')->count())->toBe(0);
})->with([[['athletes.update']], [['federations.access-all']]]);

test('transfers validate destination origin and notes and cannot replay a completed move', function () {
    [$origin, $destination, $athlete] = transferFixture();
    $url = route('federations.athletes.transfer', [$origin, $athlete]);
    $this->post($url, [])->assertRedirect(route('login'));
    $actor = transferActor();
    $this->actingAs($actor);
    foreach ([null, $origin->id, 999999, 'bad'] as $id) {
        $this->post($url, ['destination_federation_id' => $id])->assertSessionHasErrors('destination_federation_id');
    }
    $this->post($url, ['destination_federation_id' => $destination->id, 'notes' => str_repeat('a', 1001)])->assertSessionHasErrors('notes');
    $this->post($url, ['destination_federation_id' => $destination->id])->assertSessionHasNoErrors();
    $this->post($url, ['destination_federation_id' => $destination->id])->assertNotFound();
    expect(fn () => app(AthleteTransfer::class)->transfer($athlete->id, $origin->id, $destination->id, $actor->id, null))->toThrow(ValidationException::class);
    expect(DB::table('athlete_transfers')->count())->toBe(1);
});

test('future memberships and historical key collisions block the entire transfer', function () {
    [$origin, $destination, $athlete, $membership] = transferFixture();
    $actor = transferActor();
    $url = route('federations.athletes.transfer', [$origin, $athlete]);
    $membership->update(['joined_on' => '2026-12-01']);
    $this->actingAs($actor)->post($url, ['destination_federation_id' => $destination->id])->assertSessionHasErrors('destination_federation_id');
    expect($membership->fresh()->left_on)->toBeNull()->and($athlete->fresh()->federation_id)->toBe($origin->id);
    $membership->update(['joined_on' => '2026-01-01']);
    $athlete->update(['historical_key' => 'ficticia']);
    Athlete::factory()->for($destination)->create(['historical_key' => 'ficticia']);
    $this->post($url, ['destination_federation_id' => $destination->id])->assertSessionHasErrors('destination_federation_id');
    expect($membership->fresh()->left_on)->toBeNull()->and(DB::table('athlete_transfers')->count())->toBe(0);
});

test('failure while opening the destination season rolls back membership and athlete changes', function () {
    [$origin, $destination, $athlete, $membership] = transferFixture();
    $this->partialMock(AthleteHistory::class)->shouldReceive('current')->once()->andThrow(new RuntimeException('Fallo ficticio'));
    expect(fn () => app(AthleteTransfer::class)->transfer($athlete->id, $origin->id, $destination->id, transferActor()->id, null))->toThrow(RuntimeException::class);
    expect($athlete->fresh()->federation_id)->toBe($origin->id)->and($membership->fresh()->left_on)->toBeNull()
        ->and($athlete->seasons()->count())->toBe(0)->and(DB::table('athlete_transfers')->count())->toBe(0);
});
