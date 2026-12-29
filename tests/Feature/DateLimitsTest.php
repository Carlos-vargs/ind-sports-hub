<?php

use App\Models\Athlete;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\User;
use App\Services\SportsHistoryExcel;
use App\Support\DateLimits;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Validator;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->travelTo(Carbon::parse('2026-10-18 12:00:00'));
});

afterEach(function () {
    $this->travelBack();
});

function dateLimitsUser(array $permissions): User
{
    $user = User::factory()->create();
    foreach ([...$permissions, 'federations.access-all'] as $permission) {
        $user->givePermissionTo(Permission::findOrCreate($permission));
    }

    return $user;
}

test('windows are calculated by Laravel and shared with React across new year', function () {
    $this->actingAs(dateLimitsUser(['athletes.create']))
        ->get(route('federations.athletes.create', Federation::factory()->create()))
        ->assertInertia(fn ($page) => $page->where('dateLimits', DateLimits::shared()));
    expect(DateLimits::shared())->toBe([
        'history' => ['minDate' => '2016-01-01', 'maxDate' => '2026-12-31'],
        'birth' => ['minDate' => '1946-01-01', 'maxDate' => '2026-10-18'],
        'planning' => ['minDate' => '2016-01-01', 'maxDate' => '2028-12-31'],
    ]);
    $this->travelTo(Carbon::parse('2027-01-01 00:00:00', 'America/Managua'));
    expect(DateLimits::bounds())->toBe(['minDate' => '2017-01-01', 'maxDate' => '2027-12-31'])
        ->and(DateLimits::bounds('birth'))->toBe(['minDate' => '1947-01-01', 'maxDate' => '2027-01-01'])
        ->and(DateLimits::bounds('planning'))->toBe(['minDate' => '2017-01-01', 'maxDate' => '2029-12-31']);
});

test('date boundaries include their endpoints and exclude adjacent days', function (string $profile, string $value, bool $valid) {
    expect(Validator::make(['date' => $value], ['date' => ['date_format:Y-m-d', DateLimits::dateRule($profile)]])->passes())->toBe($valid);
})->with([
    ['history', '2016-01-01', true], ['history', '2026-12-31', true],
    ['history', '2015-12-31', false], ['history', '2027-01-01', false],
    ['birth', '1946-01-01', true], ['birth', '2026-10-18', true],
    ['birth', '1945-12-31', false], ['birth', '2026-10-19', false],
    ['planning', '2016-01-01', true], ['planning', '2028-12-31', true],
    ['planning', '2015-12-31', false], ['planning', '2029-01-01', false],
]);

test('historical years stop at current year and imports remain strictly historical', function () {
    foreach ([2015 => false, 2016 => true, 2026 => true, 2027 => false] as $year => $valid) {
        expect(Validator::make(['year' => $year], ['year' => ['integer', DateLimits::yearRange()]])->passes())->toBe($valid);
    }
    expect(Validator::make(['year' => 2026], ['year' => ['integer', DateLimits::yearRange(pastOnly: true)]])->fails())->toBeTrue();
    expect(Validator::make(['year' => 2025], ['year' => ['integer', DateLimits::yearRange(pastOnly: true)]])->passes())->toBeTrue();
});

test('athletes keep an original birth date outside the window but cannot replace it with another', function () {
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create(['birth_date' => '1940-01-01']);
    $this->actingAs(dateLimitsUser(['athletes.update', 'athletes.create']));
    $data = ['first_name' => 'Nombre', 'last_name' => 'Ficticio', 'discipline' => 'Natación', 'status' => 'active', 'birth_date' => '1940-01-01'];
    $this->patch(route('federations.athletes.update', [$federation, $athlete]), $data)->assertSessionHasNoErrors();
    expect($athlete->fresh()->birth_date->toDateString())->toBe('1940-01-01');
    $this->patch(route('federations.athletes.update', [$federation, $athlete]), [...$data, 'birth_date' => '1941-01-01'])->assertSessionHasErrors('birth_date');
    $this->post(route('federations.athletes.store', $federation), $data)->assertSessionHasErrors('birth_date');
    $this->patch(route('federations.athletes.update', [$federation, $athlete]), [...$data, 'birth_date' => '1946-01-01'])->assertSessionHasNoErrors();
});

test('planning accepts two future years and preserves dates on older competitions', function () {
    $federation = Federation::factory()->create();
    $this->actingAs(dateLimitsUser(['competitions.create', 'competitions.update', 'competitions.view']));
    $data = ['federation_id' => $federation->id, 'title' => 'Actividad ficticia', 'scheduled_on' => '2028-12-31'];
    $this->post(route('competitions.store'), $data)->assertSessionHasNoErrors();
    $competition = Competition::firstOrFail();
    $this->get(route('competitions.index', ['year' => 2028]))->assertInertia(fn ($page) => $page->where('competitions.total', 1));
    foreach (['excel', 'pdf'] as $format) {
        $this->get(route('federations.calendar.'.$format, [$federation, 'year' => 2028]))->assertOk();
        $this->get(route('federations.calendar.'.$format, [$federation, 'year' => 2029]))->assertSessionHasErrors('year');
    }
    $this->post(route('competitions.store'), [...$data, 'scheduled_on' => '2029-01-01'])->assertSessionHasErrors('scheduled_on');
    $competition->update(['scheduled_on' => '2010-02-01', 'ends_on' => '2010-02-03', 'calendar_year' => 2010]);
    $this->patch(route('competitions.update', $competition), [...$data, 'scheduled_on' => '2010-02-01', 'title' => 'Título editado'])->assertSessionHasNoErrors();
    expect($competition->fresh()->ends_on->toDateString())->toBe('2010-02-03');
    $this->patch(route('competitions.update', $competition), [...$data, 'scheduled_on' => '2011-02-01'])->assertSessionHasErrors('scheduled_on');
});

test('memberships preserve either legacy endpoint and reject new values outside the window', function () {
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();
    $team = NationalTeam::create(['federation_id' => $federation->id, 'name' => 'Selección ficticia', 'kind' => 'selection', 'is_active' => true]);
    $membership = $team->memberships()->create(['athlete_id' => $athlete->id, 'joined_on' => '2010-01-01', 'left_on' => '2012-01-01']);
    $this->actingAs(dateLimitsUser(['athletes.update']));
    $url = route('federations.teams.memberships.update', [$federation, $team, $membership]);
    $data = ['athlete_id' => $athlete->id, 'joined_on' => '2010-01-01', 'left_on' => '2012-01-01', 'notes' => 'Nota editada'];
    $this->patch($url, $data)->assertSessionHasNoErrors();
    $this->patch($url, [...$data, 'joined_on' => '2011-01-01'])->assertSessionHasErrors('joined_on');
    $this->patch($url, [...$data, 'left_on' => '2027-01-01'])->assertSessionHasErrors('left_on');
    $this->patch($url, [...$data, 'joined_on' => null])->assertSessionHasNoErrors();
});

test('existing annual states and achievements retain their year without opening other legacy years', function () {
    $federation = Federation::factory()->create();
    $athlete = Athlete::factory()->for($federation)->create();
    $athlete->seasons()->create(['federation_id' => $federation->id, 'year' => 2010]);
    $performance = $athlete->performances()->create(['federation_id' => $federation->id, 'year' => 2010, 'achievements' => 'Logro ficticio']);
    $this->actingAs(dateLimitsUser(['athletes.update']));
    $this->post(route('federations.athletes.seasons.store', [$federation, $athlete]), ['year' => 2010, 'status' => 'inactive'])->assertSessionHasNoErrors();
    $this->post(route('federations.athletes.seasons.store', [$federation, $athlete]), ['year' => 2011])->assertSessionHasErrors('year');
    $url = route('federations.athletes.performances.update', [$federation, $athlete, $performance]);
    $this->patch($url, ['year' => 2010, 'achievements' => 'Logro editado'])->assertSessionHasNoErrors();
    $this->patch($url, ['year' => 2011, 'achievements' => 'Logro editado'])->assertSessionHasErrors('year');
    $this->post(route('federations.athletes.performances.store', [$federation, $athlete]), ['year' => 2010, 'achievements' => 'Otro logro'])->assertSessionHasErrors('year');
});

test('historical spreadsheets validate the moving lower bound and keep the previous year maximum', function () {
    $federation = Federation::factory()->create();
    foreach ([2015 => 1, 2016 => 0, 2025 => 0, 2026 => 1] as $year => $errors) {
        $values = array_fill_keys(SportsHistoryExcel::INDICATORS, null);
        $values['anio'] = (string) $year;
        $result = app(SportsHistoryExcel::class)->validateRows([
            ['sheet' => 'Indicadores', 'row' => 2, 'values' => $values, 'formula' => false],
        ], $federation);
        expect($result['errors'])->toBe($errors);
    }
});
