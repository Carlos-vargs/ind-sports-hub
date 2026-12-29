<?php

use App\Models\Competition;
use App\Models\Federation;
use App\Services\FederationAnnualReport;
use App\Services\FederationCalendarExport;

test('activity date is required and valid including pending activities', function ($date) {
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser())->post(route('competitions.store'), competitionData($federation, [
        'scheduled_on' => $date, 'status' => 'pending',
    ]))->assertSessionHasErrors('scheduled_on');
    expect(Competition::count())->toBe(0);
})->with([null, '', '2026-02-30', '1899-12-31', '2101-01-01', [['2026-01-01']]]);

test('server derives date metadata and organizer on create and normalizes legacy ranges on update', function () {
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser())->post(route('competitions.store'), competitionData($federation, [
        'calendar_year' => 2000, 'ends_on' => '2030-01-01', 'date_precision' => 'unknown',
        'organizer' => 'Manipulado', 'status' => 'pending',
    ]))->assertSessionHasNoErrors();
    $event = Competition::firstOrFail();
    expect($event->calendar_year)->toBe(2026)->and($event->ends_on->format('Y-m-d'))->toBe('2026-09-29')
        ->and($event->date_precision)->toBe('exact')->and($event->organizer)->toBe($federation->acronym)
        ->and($event->status)->toBe('pending');
    $event->update(['ends_on' => '2026-10-05', 'date_precision' => 'tentative']);
    $this->patch(route('competitions.update', $event), competitionData($federation, ['scheduled_on' => '2027-03-04']))->assertSessionHasNoErrors();
    expect($event->refresh()->calendar_year)->toBe(2027)->and($event->ends_on->format('Y-m-d'))->toBe('2027-03-04')
        ->and($event->date_precision)->toBe('exact');
    $this->get(route('competitions.edit', $event))->assertInertia(fn ($page) => $page->where('statuses.pending', 'Pendiente'));
});

test('competition types include territorial choices without a conditional scope field', function () {
    $federation = Federation::factory()->create();
    $this->actingAs(competitionUser());
    $types = array_keys(Competition::TYPES);
    $this->post(route('competitions.store'), competitionData($federation, ['types' => $types]))->assertSessionHasNoErrors();
    $event = Competition::firstOrFail();
    expect($event->types)->toBe($types)->and($event->scope)->toBe('international');
    $calendar = app(FederationCalendarExport::class)->build($federation, '2026-01-01', '2026-12-31', []);
    expect($calendar['sections'][0]['rows'][0][7])->toBe('Municipal · Departamental · Regional · Nacional · Internacional · Abierto · Clasificatorio · Oficial');
    expect(app(FederationAnnualReport::class)->build($federation, 2026)['international_events_count'])->toBe(1);
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => ['national']]))->assertSessionHasNoErrors();
    expect($event->refresh()->types)->toBe(['national'])->and($event->scope)->toBe('national');
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => ['regional', 'official'], 'scope' => 'ignored']))->assertSessionHasNoErrors();
    expect($event->refresh()->types)->toBe(['regional', 'official'])->and($event->scope)->toBe('regional');
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => ['invented']]))->assertSessionHasErrors('types.0');
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => [['invalid']]]))->assertSessionHasErrors('types.0');
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => ['national', 'national']]))->assertSessionHasErrors('types.0');
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => []]))->assertSessionHasNoErrors();
    expect($event->refresh()->types)->toBe([]);
});

test('legacy scope appears among types and stays compatible on save with audit history', function () {
    $federation = Federation::factory()->create();
    $event = Competition::create(competitionData($federation, ['types' => ['national', 'official'], 'scope' => 'regional']));
    $this->actingAs(competitionUser());
    $this->get(route('competitions.edit', $event))->assertInertia(fn ($page) => $page->where('competition.types', ['national', 'official', 'regional']));
    expect($event->refresh()->scope)->toBe('regional');
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => $event->typeCodes()]))->assertSessionHasNoErrors();
    expect($event->refresh()->scope)->toBe('regional')->and($event->types)->toBe(['national', 'official', 'regional']);
    $audit = $event->changes()->where('action', 'activity-updated')->firstOrFail();
    expect($audit->before['scope'])->toBe('regional')->and($audit->after['types'])->toBe(['national', 'official', 'regional']);
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => ['national', 'regional', 'international']]))->assertSessionHasNoErrors();
    expect($event->refresh()->scope)->toBe('regional');
    expect(app(FederationAnnualReport::class)->build($federation, 2026)['international_events_count'])->toBe(1);
    $this->patch(route('competitions.update', $event), competitionData($federation, ['types' => ['official']]))->assertSessionHasNoErrors();
    expect($event->refresh()->typeCodes())->toBe(['official'])->and($event->scope)->toBeNull();
});

test('cancelled activities require a reason and other statuses clear it without losing audit history', function () {
    $federation = Federation::factory()->create();
    $data = competitionData($federation, ['status' => 'cancelled']);
    $this->actingAs(competitionUser());
    $this->post(route('competitions.store'), $data)->assertSessionHasErrors('change_reason');
    $this->post(route('competitions.store'), [...$data, 'change_reason' => '   '])->assertSessionHasErrors('change_reason');
    $this->post(route('competitions.store'), [...$data, 'change_reason' => 'Cancelación ficticia'])->assertSessionHasNoErrors();
    $event = Competition::firstOrFail();
    $this->patch(route('competitions.update', $event), $data)->assertSessionHasErrors('change_reason');
    $this->patch(route('competitions.update', $event), competitionData($federation, [
        'status' => 'completed', 'change_reason' => 'Valor oculto',
    ]))->assertSessionHasNoErrors();
    expect($event->refresh()->change_reason)->toBeNull();
    $change = $event->changes()->where('action', 'activity-updated')->firstOrFail();
    expect($change->before['change_reason'])->toBe('Cancelación ficticia')->and($change->after['change_reason'])->toBeNull();
});

test('removed activity fields reject writes even for financial managers and preserve legacy values', function () {
    $federation = Federation::factory()->create();
    $legacy = ['attendance' => 10, 'results' => 'Histórico', 'executed_amount' => '100.00',
        'referee_payment' => '20.00', 'expected_athletes' => 5, 'expected_staff' => 2];
    $event = Competition::create(competitionData($federation, $legacy));
    $this->actingAs(competitionUser());
    foreach ($legacy as $field => $value) {
        $this->post(route('competitions.store'), competitionData($federation, [$field => $value]))->assertSessionHasErrors($field);
        $this->patch(route('competitions.update', $event), competitionData($federation, [$field => null]))->assertSessionHasErrors($field);
    }
    $this->patch(route('competitions.update', $event), competitionData($federation, ['title' => 'Título editado']))->assertSessionHasNoErrors();
    $event->refresh();
    foreach ($legacy as $field => $value) {
        expect($event->$field)->toBe($value);
    }
    expect(Competition::count())->toBe(1);
});
