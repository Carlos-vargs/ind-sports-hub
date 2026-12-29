<?php

use App\Models\User;

it('redirects guests from the home page to login', function () {
    $this->get('/')
        ->assertStatus(302)
        ->assertRedirect(route('login'));
});

it('redirects authenticated users from the home page to dashboard', function () {
    $this->actingAs(User::factory()->create())
        ->get('/')
        ->assertStatus(302)
        ->assertRedirect(route('dashboard'));
});
