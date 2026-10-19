<?php

use App\Models\Competition;
use App\Models\Federation;

function tabEvent(): Competition
{
    return Competition::create(competitionData(Federation::factory()->create()));
}

test('activity tabs support permitted direct links', function ($tab) {
    $event = tabEvent();
    $this->actingAs(competitionUser())->get(route('competitions.show', ['competition' => $event, 'tab' => $tab]))
        ->assertOk()->assertInertia(fn ($page) => $page->where('activeTab', $tab));
})->with(['general', 'participants', 'results', 'expenses', 'documents']);

test('activity tabs default to general for missing invalid or malformed values', function ($query) {
    $event = tabEvent();
    $this->actingAs(competitionUser())->get(route('competitions.show', ['competition' => $event, ...$query]))
        ->assertOk()->assertInertia(fn ($page) => $page->where('activeTab', 'general'));
})->with([[[]], [['tab' => 'invented']], [['tab' => ['expenses']]], [['tab' => '']]]);

test('restricted activity tabs fall back without exposing protected data', function ($tab) {
    $event = tabEvent();
    $this->actingAs(competitionUser(['competitions.view']))->get(route('competitions.show', ['competition' => $event, 'tab' => $tab]))
        ->assertOk()->assertInertia(fn ($page) => $page->where('activeTab', 'general')->where('canViewExpenses', false)
        ->where('canViewDocuments', false)->has('expenses', 0)->has('documents', 0));
})->with(['expenses', 'documents']);

test('document viewers can open the documents tab without activity update permission', function () {
    $event = tabEvent();
    $this->actingAs(competitionUser(['competitions.view', 'competitions.documents.view']))
        ->get(route('competitions.show', ['competition' => $event, 'tab' => 'documents']))
        ->assertInertia(fn ($page) => $page->where('activeTab', 'documents')->where('canUpdate', false));
});
