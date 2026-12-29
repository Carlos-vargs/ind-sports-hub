<?php

use App\Models\Federation;
use App\Models\User;
use Spatie\Permission\Models\Permission;

function federationIndexUser(bool $accessAll = true): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('federations.view'));
    if ($accessAll) {
        $user->givePermissionTo(Permission::findOrCreate('federations.access-all'));
    }

    return $user;
}

test('federation summary includes all three classifications', function () {
    foreach ([true, false, null] as $classification) {
        Federation::factory()->create(['is_olympic' => $classification]);
    }

    $this->actingAs(federationIndexUser())->get('/federations')->assertOk()
        ->assertInertia(fn ($page) => $page->component('Federations/Index')
            ->has('federations', 3)
            ->where('filters', ['q' => '', 'classification' => null])
            ->where('federationCounts', ['total' => 3, 'olympic' => 1, 'non_olympic' => 1, 'unclassified' => 1]));
});

test('federation classification filters distinguish false from null', function ($classification, $value) {
    foreach ([true, false, null] as $type) {
        Federation::factory()->create(['is_olympic' => $type]);
    }

    $this->actingAs(federationIndexUser())->get('/federations?classification='.$classification)->assertOk()
        ->assertInertia(fn ($page) => $page->has('federations', 1)
            ->where('federations.0.is_olympic', $value)
            ->where('filters.classification', $classification)
            ->where('federationCounts.total', 1)
            ->where('federationCounts.'.$classification, 1));
})->with([['olympic', true], ['non_olympic', false], ['unclassified', null]]);

test('federation search matches each field case insensitively and trims input', function ($field) {
    $match = Federation::factory()->create([$field => 'FindMe', 'is_olympic' => true]);
    Federation::factory()->create();

    $this->actingAs(federationIndexUser())->get('/federations?'.http_build_query(['q' => '  fInDmE  ']))
        ->assertOk()->assertInertia(fn ($page) => $page->has('federations', 1)
        ->where('federations.0.id', $match->id)
        ->where('filters.q', 'fInDmE')
        ->where('federationCounts.total', 1));
})->with(['name', 'acronym', 'headquarters', 'description']);

test('federation search treats wildcard characters literally', function () {
    $match = Federation::factory()->create(['name' => 'Club 100%_!']);
    Federation::factory()->create(['name' => 'Club 100abc']);
    $this->actingAs(federationIndexUser())->get('/federations?'.http_build_query(['q' => '%_!']))
        ->assertOk()->assertInertia(fn ($page) => $page->has('federations', 1)->where('federations.0.id', $match->id));
});

test('federation filters combine and a clean URL restores the catalog', function () {
    Federation::factory()->create(['name' => 'Club Nacional', 'is_olympic' => true]);
    Federation::factory()->create(['name' => 'Club Regional', 'is_olympic' => false]);
    $this->actingAs(federationIndexUser())->get('/federations?q=club&classification=non_olympic')
        ->assertOk()->assertInertia(fn ($page) => $page->has('federations', 1)->where('federationCounts.non_olympic', 1));
    $this->get('/federations?q=inexistente')->assertOk()->assertInertia(fn ($page) => $page
        ->has('federations', 0)->where('federationCounts', ['total' => 0, 'olympic' => 0, 'non_olympic' => 0, 'unclassified' => 0]));
    $this->get('/federations')->assertOk()->assertInertia(fn ($page) => $page->has('federations', 2)
        ->where('filters', ['q' => '', 'classification' => null])->where('federationCounts.total', 2));
});

test('federation search and counts never include unassigned federations', function () {
    $user = federationIndexUser(false);
    $first = Federation::factory()->create(['is_olympic' => true]);
    $second = Federation::factory()->create(['is_olympic' => null]);
    $hidden = Federation::factory()->create(['name' => 'Secreta', 'is_olympic' => false]);
    $user->federations()->attach([$first->id, $second->id]);
    $this->actingAs($user)->get('/federations')->assertOk()->assertInertia(fn ($page) => $page
        ->has('federations', 2)->where('federationCounts', ['total' => 2, 'olympic' => 1, 'non_olympic' => 0, 'unclassified' => 1]));
    $this->get('/federations?'.http_build_query(['q' => $hidden->name]))->assertOk()
        ->assertInertia(fn ($page) => $page->has('federations', 0)->where('federationCounts.total', 0));
});

test('unassigned users receive an empty federation catalog and summary', function () {
    Federation::factory()->create();
    $this->actingAs(federationIndexUser(false))->get('/federations')->assertOk()
        ->assertInertia(fn ($page) => $page->has('federations', 0)
            ->where('federationCounts', ['total' => 0, 'olympic' => 0, 'non_olympic' => 0, 'unclassified' => 0]));
});

test('single federation users retain the redirect even when filters exclude their federation', function () {
    $user = federationIndexUser(false);
    $federation = Federation::factory()->create(['is_olympic' => true]);
    $user->federations()->attach($federation);
    $this->actingAs($user)->get('/federations?classification=non_olympic')
        ->assertRedirect(route('federations.show', $federation));
});

test('federation filters reject invalid query parameters', function ($filters, $field) {
    $this->actingAs(federationIndexUser())->get('/federations?'.http_build_query($filters))
        ->assertSessionHasErrors($field);
})->with([
    [['q' => str_repeat('x', 256)], 'q'],
    [['q' => ['invalid']], 'q'],
    [['classification' => 'active'], 'classification'],
    [['classification' => ['olympic']], 'classification'],
]);
