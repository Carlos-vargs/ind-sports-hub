<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\User;
use Spatie\Permission\Models\Permission;

function achievementEditor(): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('athletes.update'));
    $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));

    return $user;
}

test('modal achievement saves independently and reloads editing history without replacing the same year', function () {
    $user = achievementEditor();
    $athlete = Athlete::factory()->create();
    $url = route('federations.athletes.performances.store', [$athlete->federation_id, $athlete->id]);
    $edit = route('federations.athletes.edit', [$athlete->federation_id, $athlete->id]);
    foreach (['Primer logro ficticio', 'Segundo logro ficticio'] as $achievement) {
        $this->actingAs($user)->post($url, ['year' => 2026, 'achievements' => $achievement])->assertSessionHasNoErrors()->assertRedirect($edit);
    }
    expect($athlete->performances()->count())->toBe(2)
        ->and($athlete->performances()->orderBy('id')->first()->achievements)->toBe('Primer logro ficticio')
        ->and($athlete->performances()->first()->recorded_by)->toBe($user->id);
    $this->get($edit)->assertInertia(fn ($page) => $page->has('athlete.history', 2)
        ->where('athlete.history.0.achievements', 'Segundo logro ficticio')
        ->where('athlete.history.1.achievements', 'Primer logro ficticio'));
});

test('editing a achievement changes only its identified record', function () {
    $user = achievementEditor();
    $athlete = Athlete::factory()->create();
    $first = $athlete->performances()->create(['year' => 2026, 'achievements' => 'Primer logro']);
    $second = $athlete->performances()->create(['year' => 2026, 'achievements' => 'Segundo logro']);
    $this->actingAs($user)->patch(route('federations.athletes.performances.update', [$athlete->federation_id, $athlete->id, $first->id]), ['year' => 2025, 'achievements' => 'Primer logro corregido', 'national_ranking' => 'Finalista'])
        ->assertSessionHasNoErrors()->assertRedirect(route('federations.athletes.edit', [$athlete->federation_id, $athlete->id]));
    expect($first->refresh()->year)->toBe(2025)->and($first->achievements)->toBe('Primer logro corregido')
        ->and($second->refresh()->achievements)->toBe('Segundo logro')->and($athlete->performances()->count())->toBe(2);
});

test('empty or invalid achievements are rejected and modal errors remain attached to the request', function () {
    $athlete = Athlete::factory()->create();
    $url = route('federations.athletes.performances.store', [$athlete->federation_id, $athlete->id]);
    $this->actingAs(achievementEditor())->post($url, ['year' => 2026, 'achievements' => '   '])->assertSessionHasErrors('achievements');
    $this->post($url, ['year' => 0, 'achievements' => str_repeat('a', 5001)])->assertSessionHasErrors(['year', 'achievements']);
    expect($athlete->performances()->count())->toBe(0);
    $this->post($url, ['year' => 2026, 'national_ranking' => 'Finalista'])->assertSessionHasNoErrors();
    expect($athlete->performances()->first()->achievements)->toBeNull();
});

test('achievement writes require update permission and exact federation athlete and achievement binding', function () {
    $athlete = Athlete::factory()->create();
    $other = Athlete::factory()->for($athlete->federation)->create();
    $record = $other->performances()->create(['year' => 2026, 'achievements' => 'Otro atleta']);
    $url = route('federations.athletes.performances.store', [$athlete->federation_id, $athlete->id]);
    $data = ['year' => 2026, 'achievements' => 'Logro de prueba'];
    $this->post($url, $data)->assertRedirect('/login');
    $this->actingAs(User::factory()->create())->post($url, $data)->assertForbidden();
    $this->actingAs(achievementEditor())->post(route('federations.athletes.performances.store', [Federation::factory()->create(), $athlete]), $data)->assertNotFound();
    $this->patch(route('federations.athletes.performances.update', [$athlete->federation_id, $athlete->id, $record]), $data)->assertNotFound();
    expect($record->refresh()->achievements)->toBe('Otro atleta')->and($athlete->performances()->count())->toBe(0);
});

test('rolling back the multiple achievement migration never discards same year history', function () {
    $athlete = Athlete::factory()->create();
    foreach (['Primero', 'Segundo'] as $value) {
        $athlete->performances()->create(['year' => 2026, 'achievements' => $value]);
    }
    $migration = require database_path('migrations/2026_09_30_020000_allow_multiple_athlete_achievements_per_year.php');
    expect(fn () => $migration->down())->toThrow(RuntimeException::class);
    expect($athlete->performances()->count())->toBe(2);
});
