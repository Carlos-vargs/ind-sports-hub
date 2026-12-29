<?php

use App\Models\Federation;
use App\Models\User;
use Database\Seeders\UserBlockingPermissionSeeder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

function blockingOperator(): User
{
    $actor = User::factory()->create();
    $actor->givePermissionTo(Permission::findOrCreate('users.block'));

    return $actor;
}

test('blocking requires its own permission and validates the reason', function () {
    $actor = User::factory()->create();
    $target = User::factory()->create();
    $actor->givePermissionTo(Permission::findOrCreate('users.update'));
    $this->actingAs($actor)->patch("/admin/users/{$target->id}/status", ['blocked' => true, 'reason' => 'Revisión'])->assertForbidden();
    $this->getJson("/admin/users/{$target->id}/status-history")->assertForbidden();
    $actor->givePermissionTo(Permission::findOrCreate('users.block'));
    foreach (['', '   ', str_repeat('a', 1001)] as $reason) {
        $this->patch("/admin/users/{$target->id}/status", ['blocked' => true, 'reason' => $reason])->assertSessionHasErrors('reason');
    }
    $this->patchJson("/admin/users/{$target->id}/status", ['blocked' => 'invalid'])->assertUnprocessable();
    expect($target->refresh()->blocked_at)->toBeNull();
    $this->assertDatabaseCount('user_account_changes', 0);
});

test('blocking and reactivation preserve access relationships and record only transitions', function () {
    $actor = blockingOperator();
    $target = User::factory()->create(['remember_token' => 'old-token']);
    $target->assignRole(Role::findOrCreate('Consulta'));
    $permission = Permission::findOrCreate('athletes.view');
    $target->givePermissionTo($permission);
    $federation = Federation::factory()->create();
    $target->federations()->attach($federation);
    $originalPassword = $target->password;
    $this->actingAs($actor);
    foreach ([true, true, false, false] as $blocked) {
        $this->patch("/admin/users/{$target->id}/status", ['blocked' => $blocked, 'reason' => 'Revisión de acceso'])
            ->assertSessionHasNoErrors()->assertRedirect();
        expect($target->refresh()->blocked_at !== null)->toBe($blocked);
    }
    expect($target->remember_token)->not->toBe('old-token')
        ->and($target->password)->toBe($originalPassword)
        ->and($target->hasRole('Consulta'))->toBeTrue()
        ->and($target->hasDirectPermission('athletes.view'))->toBeTrue()
        ->and($target->federations()->whereKey($federation)->exists())->toBeTrue();
    $this->assertDatabaseCount('user_account_changes', 2);
    $this->getJson("/admin/users/{$target->id}/status-history")->assertOk()
        ->assertJsonPath('data.0.action', 'enabled')->assertJsonPath('data.1.reason', 'Revisión de acceso')
        ->assertJsonPath('data.1.actor', $actor->name);
});

test('own account and last enabled administrator cannot be blocked', function () {
    $actor = blockingOperator();
    $adminRole = Role::findOrCreate('Administrador');
    $target = User::factory()->create()->assignRole($adminRole);
    $other = User::factory()->create()->assignRole($adminRole);
    $other->forceFill(['blocked_at' => now()])->save();
    $this->actingAs($actor)->patch("/admin/users/{$actor->id}/status", ['blocked' => true, 'reason' => 'Revisión'])->assertSessionHasErrors('reason');
    $this->patch("/admin/users/{$target->id}/status", ['blocked' => true, 'reason' => 'Revisión'])->assertSessionHasErrors('reason');
    $this->assertDatabaseCount('user_account_changes', 0);
    $actor->assignRole($adminRole);
    $this->patch("/admin/users/{$target->id}/status", ['blocked' => true, 'reason' => 'Revisión'])->assertSessionHasNoErrors();
    expect($target->refresh()->blocked_at)->not->toBeNull();
});

test('blocked users cannot log in even with remember me and can log in after reactivation', function () {
    $target = User::factory()->create();
    $target->forceFill(['blocked_at' => now()])->save();
    $this->post('/login', ['email' => $target->email, 'password' => 'password', 'remember' => true])->assertSessionHasErrors('email');
    $this->assertGuest();
    $target->forceFill(['blocked_at' => null])->save();
    $this->post('/login', ['email' => $target->email, 'password' => 'password', 'remember' => true])->assertRedirect();
    $this->assertAuthenticatedAs($target);
});

test('an already authenticated blocked account is logged out before accessing protected actions', function () {
    $target = blockingOperator();
    $target->forceFill(['blocked_at' => now()])->save();
    $this->actingAs($target)->get('/dashboard')->assertRedirect('/login');
    $this->assertGuest();
});

test('blocking deletes database sessions only for the target and rotates its remember token', function () {
    config(['session.driver' => 'database']);
    $actor = blockingOperator();
    $target = User::factory()->create(['remember_token' => 'old-token']);
    foreach (['target-a', 'target-b', 'other'] as $id) {
        DB::table('sessions')->insert(['id' => $id, 'user_id' => $id === 'other' ? $actor->id : $target->id, 'payload' => '', 'last_activity' => time()]);
    }
    $this->actingAs($actor)->patch("/admin/users/{$target->id}/status", ['blocked' => true, 'reason' => 'Revisión'])->assertSessionHasNoErrors();
    $this->assertDatabaseMissing('sessions', ['user_id' => $target->id]);
    $this->assertDatabaseHas('sessions', ['id' => 'other']);
    expect($target->refresh()->remember_token)->not->toBe('old-token');
});

test('the additive permission seeder preserves existing assignments and is idempotent', function () {
    $role = Role::findOrCreate('Administrador');
    $role->givePermissionTo(Permission::findOrCreate('custom.permission'));
    $other = Role::findOrCreate('Consulta');
    $this->seed(UserBlockingPermissionSeeder::class);
    $this->seed(UserBlockingPermissionSeeder::class);
    expect($role->fresh()->hasPermissionTo('users.block'))->toBeTrue()
        ->and($role->fresh()->hasPermissionTo('custom.permission'))->toBeTrue()
        ->and($other->fresh()->hasPermissionTo('users.block'))->toBeFalse();
});

test('a remember cookie issued before blocking cannot restore access after reactivation', function () {
    $actor = blockingOperator();
    $target = User::factory()->create(['remember_token' => 'previous-remember-token']);
    $cookieName = Auth::guard('web')->getRecallerName();
    $cookie = implode('|', [$target->id, $target->remember_token, $target->password]);
    $this->actingAs($actor)->patch("/admin/users/{$target->id}/status", ['blocked' => true, 'reason' => 'Revisión'])->assertSessionHasNoErrors();
    $this->patch("/admin/users/{$target->id}/status", ['blocked' => false])->assertSessionHasNoErrors();
    $this->app['auth']->forgetGuards();
    $this->withCookie($cookieName, $cookie)->get('/dashboard')->assertRedirect('/login');
    $this->assertGuest();
});

test('account history is paginated and scoped to the requested account', function () {
    $actor = blockingOperator();
    $target = User::factory()->create();
    foreach (range(1, 16) as $index) {
        DB::table('user_account_changes')->insert([
            'user_id' => $target->id, 'recorded_by' => $actor->id, 'action' => 'enabled',
            'reason' => null, 'created_at' => now(), 'updated_at' => now(),
        ]);
    }
    $this->actingAs($actor)->getJson("/admin/users/{$target->id}/status-history")
        ->assertOk()->assertJsonCount(15, 'data')->assertJsonPath('total', 16);
    $this->getJson("/admin/users/{$target->id}/status-history?page=2")
        ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('current_page', 2);
    $this->getJson("/admin/users/{$actor->id}/status-history")
        ->assertOk()->assertJsonCount(0, 'data');
});
