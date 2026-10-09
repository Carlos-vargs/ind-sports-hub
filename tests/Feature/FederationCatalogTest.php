<?php

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\SportsCategoryBase;
use App\Models\SportsModality;
use App\Models\User;
use Database\Seeders\UseCaseRoleSeeder;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create();
    $this->user = User::factory()->create();
    $this->user->assignRole('Encargado de federación');
    $this->user->federations()->attach($this->federation);
    $this->actingAs($this->user);
});
test('one base manages several types with validation and preserved identities', function () {
    $this->post(route('federations.catalog.categories.store', $this->federation), ['name' => '53 kg', 'discipline' => 'Pesas', 'is_active' => true])->assertSessionHasNoErrors();
    $base = SportsCategoryBase::firstOrFail();
    $this->post(route('federations.catalog.categories.store', $this->federation), ['name' => ' 53 KG ', 'discipline' => 'pesas', 'is_active' => true])->assertSessionHasErrors('name');
    foreach (['male', 'female'] as $sex) {
        $this->post(route('federations.catalog.types.store', [$this->federation, $base]), ['sex' => $sex, 'is_active' => true])->assertSessionHasNoErrors();
    }
    $this->post(route('federations.catalog.types.store', [$this->federation, $base]), ['sex' => 'male', 'is_active' => true])->assertSessionHasErrors('type_label');
    expect(SportsCategoryBase::count())->toBe(1)->and($base->types()->count())->toBe(2);
    $type = $base->types()->first();
    $key = $type->category_key;
    $this->patch(route('federations.catalog.types.update', [$this->federation, $base, $type]), ['sex' => $type->sex, 'is_active' => false])->assertSessionHasNoErrors();
    expect($type->fresh()->is_active)->toBeFalse()->and($type->fresh()->category_key)->toBe($key);
    $this->get(route('federations.show', [$this->federation, 'tab' => 'catalogs']))->assertInertia(fn ($page) => $page->where('activeTab', 'catalogs')->has('catalogPanel.categories', 1)->has('catalogPanel.categories.0.types', 2)->where('teamPanel', null)->has('athletesPage.data', 0));
});
test('legacy category ids and provenance keys survive base reconciliation', function () {
    $types = collect(['69 kg', 'Sub 17 69 kg', 'Juvenil 69 kg', '65', '-67 kg', '+67 kg', '67 kg'])->map(function ($name) {
        $data = ['federation_id' => $this->federation->id, 'name' => $name, 'discipline' => 'Pesas', 'sex' => 'female'];

        return SportsCategory::create([...$data, 'category_key' => SportsCategory::key($data)]);
    });
    expect($types[0]->base_id)->toBe($types[1]->base_id)->toBe($types[2]->base_id)->and($types[1]->type_label)->toBe('Sub 17')->and($types[2]->type_label)->toBe('Juvenil')->and($types[1]->min_age)->toBeNull()->and($types[3]->base->needs_review)->toBeTrue()->and($types[3]->base->name)->toBe('65')->and($types->slice(4)->pluck('base_id')->unique())->toHaveCount(3);
    foreach ($types as $type) {
        expect($type->category_key)->toBe(SportsCategory::key($type->getAttributes()))->and($type->fresh()->id)->toBe($type->id);
    }
});
test('catalog rejects cross federation references and readonly writes', function () {
    $other = Federation::factory()->create();
    $base = SportsCategoryBase::create(['federation_id' => $other->id, 'name' => 'Ajena', 'discipline' => 'Pesas', 'catalog_key' => 'foreign']);
    $this->post(route('federations.catalog.types.store', [$this->federation, $base]), ['is_active' => true])->assertNotFound();
    $this->post(route('federations.catalog.categories.store', $other), ['name' => '53 kg', 'discipline' => 'Pesas', 'is_active' => true])->assertForbidden();
    $this->user->syncRoles([]);
    $this->user->givePermissionTo('federations.view');
    $this->get(route('federations.show', [$this->federation, 'tab' => 'catalogs']))->assertOk();
    $this->post(route('federations.catalog.categories.store', $this->federation), ['name' => '53 kg', 'discipline' => 'Pesas', 'is_active' => true])->assertForbidden();
});

test('inactive catalog items cannot be newly assigned but existing group references survive edits', function () {
    $data = ['federation_id' => $this->federation->id, 'name' => '53 kg', 'discipline' => 'Pesas', 'sex' => 'female'];
    $type = SportsCategory::create([...$data, 'category_key' => SportsCategory::key($data)]);
    $modality = SportsModality::create(['federation_id' => $this->federation->id, 'name' => 'Arranque']);
    $payload = ['name' => 'Grupo ficticio', 'kind' => 'selection', 'category_id' => $type->id, 'modality_id' => $modality->id, 'is_active' => true];
    $this->post(route('federations.teams.store', $this->federation), $payload)->assertSessionHasNoErrors();
    $team = NationalTeam::firstOrFail();
    $type->base->update(['is_active' => false]);
    $modality->update(['is_active' => false]);
    $this->post(route('federations.teams.store', $this->federation), $payload)->assertSessionHasErrors(['category_id', 'modality_id']);
    $this->patch(route('federations.teams.update', [$this->federation, $team]), [...$payload, 'name' => 'Grupo corregido'])->assertSessionHasNoErrors();
    expect($team->fresh()->category_id)->toBe($type->id)->and($team->fresh()->modality_id)->toBe($modality->id)->and(NationalTeam::count())->toBe(1);
});

test('modalities validate duplicates age ranges and preserve deactivated references', function () {
    $this->post(route('federations.catalog.modalities.store', $this->federation), ['name' => 'Arranque', 'is_active' => true])->assertSessionHasNoErrors();
    $this->post(route('federations.catalog.modalities.store', $this->federation), ['name' => ' arranque ', 'is_active' => true])->assertSessionHasErrors('name');
    $modality = SportsModality::firstOrFail();
    $this->patch(route('federations.catalog.modalities.update', [$this->federation, $modality]), ['name' => 'Arranque', 'is_active' => false])->assertSessionHasNoErrors();
    expect($modality->fresh()->is_active)->toBeFalse()->and(SportsModality::count())->toBe(1);
    $this->post(route('federations.catalog.categories.store', $this->federation), ['name' => '53 kg', 'discipline' => 'Pesas', 'is_active' => true]);
    $base = SportsCategoryBase::firstOrFail();
    $this->post(route('federations.catalog.types.store', [$this->federation, $base]), ['min_age' => 18, 'max_age' => 12, 'is_active' => true])->assertSessionHasErrors('max_age');
    expect($base->types()->count())->toBe(0);
});

test('inactive seasonal references and edited base names keep athlete history intact', function () {
    $data = ['federation_id' => $this->federation->id, 'name' => '53 kg', 'discipline' => 'Pesas', 'sex' => 'female'];
    $type = SportsCategory::create([...$data, 'category_key' => SportsCategory::key($data)]);
    $athlete = Athlete::factory()->for($this->federation)->create(['discipline' => 'Pesas', 'category_id' => $type->id]);
    $athlete->seasons()->create(['federation_id' => $this->federation->id, 'year' => 2025, 'category_id' => $type->id, 'status' => 'active']);
    $type->base->update(['name' => 'Categoría corregida', 'discipline' => 'Pesas corregida', 'is_active' => false]);
    $this->post(route('federations.athletes.seasons.store', [$this->federation, $athlete]), ['year' => 2025, 'category_id' => $type->id, 'status' => 'inactive'])->assertSessionHasNoErrors();
    $this->patch(route('federations.athletes.update', [$this->federation, $athlete]), ['first_name' => $athlete->first_name, 'last_name' => $athlete->last_name, 'discipline' => 'Pesas', 'category_id' => $type->id, 'status' => 'active'])->assertSessionHasNoErrors();
    expect($athlete->fresh()->category_id)->toBe($type->id)->and($athlete->seasons()->where('year', 2025)->count())->toBe(1)->and($athlete->seasons()->where('year', 2025)->first()->category_id)->toBe($type->id)->and($type->fresh()->name)->toBe('53 kg');
    $this->post(route('federations.athletes.seasons.store', [$this->federation, $athlete]), ['year' => 2024, 'category_id' => $type->id])->assertSessionHasErrors('category_id');
    $this->post(route('federations.athletes.seasons.store', [$this->federation, $athlete]), ['year' => 'inválido', 'category_id' => $type->id])->assertSessionHasErrors('year');
});
