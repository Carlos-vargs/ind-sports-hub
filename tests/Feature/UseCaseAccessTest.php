<?php

use App\Models\Athlete;
use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Services\SportsDocuments;
use App\Support\RoleCatalog;
use Database\Seeders\UseCaseRoleSeeder;
use Database\Seeders\UseCaseUserSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;

function useCaseUser(string $role, ?Federation $federation = null): User
{
    $user = User::factory()->create();
    $user->assignRole($role);
    if ($federation) {
        $user->federations()->attach($federation);
    }

    return $user;
}

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
});

test('use case profiles have exactly their default permissions', function () {
    foreach (RoleCatalog::permissions() as $name => $permissions) {
        expect(Role::findByName($name)->permissions()->pluck('name')->all())->toEqualCanonicalizing($permissions);
    }
});

test('federation users see only assigned federations athletes calendars and dashboard records', function (string $role) {
    $own = Federation::factory()->create();
    $other = Federation::factory()->create();
    $user = useCaseUser($role, $own);
    Athlete::factory()->for($own)->create();
    Athlete::factory()->for($other)->create();
    Competition::create(['federation_id' => $own->id, 'title' => 'Propia', 'scheduled_on' => now()->toDateString()]);
    Competition::create(['federation_id' => $other->id, 'title' => 'Ajena', 'scheduled_on' => now()->toDateString()]);
    $this->actingAs($user)->get('/federations')->assertRedirect(route('federations.show', $own));
    $this->get('/federations/'.$own->id)->assertInertia(fn ($page) => $page
        ->has('navigation.federations', 1)->where('auth.permissions.accessAllFederations', false)
        ->where('auth.permissions.viewUsers', false)->where('auth.permissions.manageRoles', false));
    $this->get('/reports')->assertOk()->assertInertia(fn ($page) => $page->component('Federations/Reports')->has('federations', 1)->where('federations.0.id', $own->id));
    $this->get('/athletes')->assertInertia(fn ($page) => $page->where('athletes.total', 1)->has('federations', 1)->where('canFilterFederation', false));
    $this->get('/competitions')->assertInertia(fn ($page) => $page->where('competitions.total', 1)->has('federations', 1));
    $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('summary.federations', 1)
        ->where('summary.activeAthletes', 1)->has('recentAthletes', 1)->where('recentAthletes.0.federation.id', $own->id));
    $this->get('/athletes?federation_id='.$other->id)->assertInertia(fn ($page) => $page->where('athletes.total', 0));
    $this->get('/competitions?federation_id='.$other->id)->assertInertia(fn ($page) => $page
        ->where('competitions.total', 1)->where('filters.federation_id', null)->where('competitions.data.0.federation_id', $own->id));
})->with(['Encargado de federación', 'Moderador de federación']);

test('federation boundaries protect read write import and private download routes', function () {
    Storage::fake('local');
    $own = Federation::factory()->create();
    $other = Federation::factory()->create();
    $user = useCaseUser('Encargado de federación', $own);
    $athlete = Athlete::factory()->for($other)->create();
    app(SportsDocuments::class)->save(fn () => $athlete, ['identity' => UploadedFile::fake()->create('identidad.pdf', 1, 'application/pdf')], $user->id);
    $document = $athlete->documents()->firstOrFail();
    $base = '/federations/'.$other->id;
    $this->actingAs($user);
    foreach ([$base, $base.'/edit', $base.'/athletes', $base.'/athletes/create', $base.'/athletes/'.$athlete->id, $base.'/athletes/'.$athlete->id.'/edit', $base.'/bank-accounts', $base.'/annual-report', $base.'/history/template', $base.'/athletes/'.$athlete->id.'/documents/'.$document->id] as $url) {
        $this->get($url)->assertForbidden();
    }
    $this->patch($base, ['name' => 'Cambio no autorizado'])->assertForbidden();
    $this->post($base.'/categories', ['name' => 'Ajena'])->assertForbidden();
    $this->post($base.'/athletes', [])->assertForbidden();
    $this->post($base.'/athletes/'.$athlete->id.'/seasons', [])->assertForbidden();
    $this->post($base.'/athletes/'.$athlete->id.'/performances', [])->assertForbidden();
    $this->post($base.'/history', [])->assertForbidden();
    $this->put($base.'/bank-accounts', [])->assertForbidden();
    expect($other->refresh()->name)->not->toBe('Cambio no autorizado');
});

test('moderator maintains own sports records without federation banking finance or user administration', function () {
    $own = Federation::factory()->create();
    $user = useCaseUser('Moderador de federación', $own);
    $this->actingAs($user)->get('/federations/'.$own->id)->assertInertia(fn ($page) => $page
        ->where('canUpdateFederation', false)->where('canManageBankAccounts', false)->where('canCreateAthlete', true)->where('canViewAnnualReport', true));
    $this->post('/federations/'.$own->id.'/athletes', ['first_name' => 'Demo', 'last_name' => 'Moderador', 'discipline' => 'Atletismo', 'status' => 'active'])->assertSessionHasNoErrors()->assertRedirect();
    expect($own->athletes()->count())->toBe(1);
    foreach (['/federations/'.$own->id.'/edit', '/federations/'.$own->id.'/bank-accounts', '/budget', '/budget/create', '/admin/users', '/admin/roles', '/federations/create'] as $url) {
        $this->get($url)->assertForbidden();
    }
    $this->patch('/profile', ['first_name' => 'Demo', 'last_name' => 'Moderador', 'email' => $user->email, 'department' => 'Managua', 'role' => 'Administrador', 'federation_ids' => [Federation::factory()->create()->id]])->assertSessionHasNoErrors()->assertRedirect();
    expect($user->fresh()->hasRole('Administrador'))->toBeFalse()->and($user->federations()->pluck('federations.id')->all())->toBe([$own->id]);
});

test('calendar writes reject foreign targets and foreign reassignment including direct URLs', function () {
    $own = Federation::factory()->create();
    $other = Federation::factory()->create();
    $user = useCaseUser('Moderador de federación', $own);
    $this->actingAs($user)->post('/competitions', ['federation_id' => $own->id, 'title' => 'Propia', 'scheduled_on' => now()->toDateString()])->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    $this->patch('/competitions/'.$competition->id, ['federation_id' => $other->id, 'title' => 'Cambio ajeno', 'scheduled_on' => now()->toDateString()])->assertForbidden();
    $this->post('/competitions', ['federation_id' => $other->id, 'title' => 'Ajena', 'scheduled_on' => now()->toDateString()])->assertForbidden();
    expect($competition->refresh()->federation_id)->toBe($own->id)->and(Competition::count())->toBe(1);
    $foreign = Competition::create(['federation_id' => $other->id, 'title' => 'Ajena', 'scheduled_on' => now()->toDateString()]);
    $this->get('/competitions/'.$foreign->id)->assertForbidden();
    $this->get('/competitions/'.$foreign->id.'/edit')->assertForbidden();
    $this->patch('/competitions/'.$foreign->id, [])->assertForbidden();
});

test('finance issues funds manager accepts and moderator and unrelated manager cannot receive them', function () {
    $own = Federation::factory()->create();
    $finance = useCaseUser('Responsable financiero IND');
    $manager = useCaseUser('Encargado de federación', $own);
    $moderator = useCaseUser('Moderador de federación', $own);
    $unrelated = useCaseUser('Encargado de federación', Federation::factory()->create());
    $own->update(['bank_codes' => ['banpro']]);
    $account = $own->bankAccounts()->create(['bank_code' => 'banpro', 'account_number' => 'DEMO-0001', 'holder' => 'Institución demo', 'currency' => 'NIO', 'is_active' => true]);
    $this->actingAs($finance)->post('/budget', ['federation_id' => $own->id, 'bank_account_id' => $account->id, 'amount' => '1000.00', 'issued_on' => now()->toDateString(), 'period_year' => now()->year, 'period_month' => now()->month, 'concept' => 'Asignación ficticia'])->assertSessionHasNoErrors()->assertRedirect();
    $allocation = BudgetAllocation::firstOrFail();
    $this->post('/budget/'.$allocation->id.'/accept')->assertForbidden();
    $this->actingAs($moderator)->post('/budget/'.$allocation->id.'/accept')->assertForbidden();
    $this->actingAs($unrelated)->post('/budget/'.$allocation->id.'/accept')->assertForbidden();
    $this->actingAs($manager)->post('/budget/'.$allocation->id.'/accept')->assertSessionHasNoErrors();
    expect($allocation->refresh()->accepted_by)->toBe($manager->id)->and($allocation->status)->toBe('accepted')
        ->and($manager->notifications()->count())->toBe(1)->and($moderator->notifications()->count())->toBe(0);
    $this->get('/budget/create')->assertForbidden();
});

test('finance can read competition evidence without editing calendar or seeing athlete identities', function () {
    Storage::fake('local');
    $federation = Federation::factory()->create();
    $finance = useCaseUser('Responsable financiero IND');
    Athlete::factory()->for($federation)->create();
    $competition = Competition::create(['federation_id' => $federation->id, 'title' => 'Evento demo', 'scheduled_on' => now()->toDateString()]);
    app(SportsDocuments::class)->save(fn () => $competition, ['payment_record' => UploadedFile::fake()->create('pago.pdf', 1, 'application/pdf')], $finance->id);
    $document = $competition->documents()->firstOrFail();
    $this->actingAs($finance)->get('/competitions/'.$competition->id)->assertInertia(fn ($page) => $page->where('canUpdate', false)->where('canViewDocuments', true)->has('documents', 1));
    $this->get('/competitions/'.$competition->id.'/documents/'.$document->id)->assertDownload('pago.pdf');
    $this->get('/competitions/'.$competition->id.'/edit')->assertForbidden();
    $this->get('/athletes')->assertForbidden();
    $this->get('/federations/'.$federation->id)->assertInertia(fn ($page) => $page->has('athletesPage.data', 0)->where('canViewAthlete', false));
    $this->get('/federations/'.$federation->id.'/athletes')->assertForbidden();
    $this->get('/dashboard')->assertInertia(fn ($page) => $page->has('recentAthletes', 0)->where('access.canViewAthletes', false)->where('access.canViewBudget', true));
});

test('planning edits calendar while codirection consults without technical or financial transitions', function () {
    $federation = Federation::factory()->create();
    $planning = useCaseUser('Planificación IND');
    $direction = useCaseUser('Codirección IND');
    $this->actingAs($planning)->post('/competitions', ['federation_id' => $federation->id, 'title' => 'Plan anual demo', 'scheduled_on' => now()->toDateString()])->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    $this->actingAs($direction)->get('/competitions/'.$competition->id)->assertOk();
    $this->get('/competitions/'.$competition->id.'/edit')->assertForbidden();
    $this->patch('/competitions/'.$competition->id, [])->assertForbidden();
    $this->get('/budget/create')->assertForbidden();
    $this->get('/admin/users')->assertForbidden();
    expect($planning->can('budget.create'))->toBeFalse()->and($direction->can('budget.accept'))->toBeFalse();
});

test('unassigned accounts have no sports data even with federation module permissions', function () {
    $federation = Federation::factory()->create();
    Athlete::factory()->for($federation)->create();
    $user = useCaseUser('Encargado de federación');
    $this->actingAs($user)->get('/federations')->assertInertia(fn ($page) => $page->has('federations', 0)->has('navigation.federations', 0));
    $this->get('/dashboard')->assertInertia(fn ($page) => $page->where('summary.federations', 0)->has('recentAthletes', 0));
    $this->get('/federations/'.$federation->id)->assertForbidden();
});

test('use case seeders are repeatable and preserve edited accounts roles and real federations', function () {
    config(['demo.user_password' => Str::password(24)]);
    $editedPassword = Str::password(24);
    foreach (UseCaseUserSeeder::DEMO_FEDERATIONS as $acronym) {
        Federation::factory()->create(['name' => 'Federación Demo de '.$acronym, 'acronym' => $acronym]);
    }
    Federation::factory()->create(['name' => 'Institución externa', 'acronym' => 'EXTERNA']);
    $this->seed(UseCaseUserSeeder::class);
    expect(User::count())->toBe(15);
    $user = User::where('email', 'encargado.fda@ind-sports-hub.test')->firstOrFail();
    expect($user->federations()->pluck('acronym')->all())->toBe(['FDA'])->and($user->hasRole('Encargado de federación'))->toBeTrue()->and(Hash::check(config('demo.user_password'), $user->password))->toBeTrue();
    $user->update(['password' => $editedPassword, 'name' => 'Nombre editado']);
    $role = Role::findByName('Moderador de federación');
    $role->revokePermissionTo('competitions.update');
    $this->seed(UseCaseUserSeeder::class);
    expect(User::count())->toBe(15)->and(Hash::check($editedPassword, $user->fresh()->password))->toBeTrue()->and($user->fresh()->name)->toBe('Nombre editado')->and($role->fresh()->hasPermissionTo('competitions.update'))->toBeFalse();
});

test('institutional reports are global and restricted accounts cannot download competition evidence', function () {
    Storage::fake('local');
    $federation = Federation::factory()->create();
    $competition = Competition::create(['federation_id' => $federation->id, 'title' => 'Evento demo', 'scheduled_on' => now()->toDateString()]);
    $direction = useCaseUser('Codirección IND');
    app(SportsDocuments::class)->save(fn () => $competition, ['payment_record' => UploadedFile::fake()->create('pago.pdf', 1, 'application/pdf')], $direction->id);
    $this->actingAs($direction)->get('/reports')->assertOk()->assertInertia(fn ($page) => $page->has('federations', 1));
    $this->get('/reports?year=0')->assertSessionHasErrors('year');
    $this->get('/competitions/'.$competition->id.'/documents/'.$competition->documents()->first()->id)->assertForbidden();
    $this->actingAs(User::factory()->create())->get('/reports')->assertForbidden();
});

test('demo user creation is disabled in production', function () {
    app()->instance('env', 'production');
    try {
        (new UseCaseUserSeeder)->run();
        expect(User::count())->toBe(0);
    } finally {
        app()->instance('env', 'testing');
    }
});

test('users assigned to multiple federations retain the federation list', function () {
    $first = Federation::factory()->create();
    $second = Federation::factory()->create();
    $user = useCaseUser('Encargado de federación', $first);
    $user->federations()->attach($second);
    $this->actingAs($user)->get('/federations')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Federations/Index')->has('federations', 2));
});

test('demo seeding requires a locally configured password', function () {
    config(['demo.user_password' => null]);
    $this->seed(UseCaseUserSeeder::class);
    expect(User::count())->toBe(0)->and(Role::where('name', 'Encargado de federación')->exists())->toBeTrue();
});
