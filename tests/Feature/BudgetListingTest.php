<?php

use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\CompetitionBudgetRequest;
use App\Models\Federation;
use App\Models\User;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->withoutVite();
    $this->travelTo(now()->setDate(2026, 11, 2));
    $this->reader = User::factory()->create();
    $this->reader->givePermissionTo(Permission::findOrCreate('budget.view-all'));
    $this->federation = Federation::factory()->create();
    $this->otherFederation = Federation::factory()->create();
    $this->actingAs($this->reader);
});

function listingRow($test, string $kind, array $overrides = [])
{
    $data = ['federation_id' => $test->federation->id, 'name' => 'Transporte nacional', 'date' => '2026-06-30', 'status' => 'pending', 'amount' => '0.10', 'currency' => 'NIO', ...$overrides];
    if ($kind === 'allocations') {
        return BudgetAllocation::create(['federation_id' => $data['federation_id'], 'reference' => 'REF-'.Str::ulid(), 'concept' => $data['name'], 'issued_on' => $data['date'], 'period_year' => 2025, 'period_month' => 1, 'amount' => $data['amount'], 'currency' => $data['currency'], 'status' => $data['status'], 'created_by' => $test->reader->id]);
    }
    $event = Competition::create(['title' => $data['name'], 'federation_id' => $data['federation_id'], 'calendar_year' => 2025]);
    $row = CompetitionBudgetRequest::create(['competition_id' => $event->id, 'requested_by' => $test->reader->id, 'request_key' => (string) Str::uuid(), 'amount' => $data['amount'], 'currency' => $data['currency'], 'status' => $data['status'], 'expenses' => []]);
    $row->created_at = $data['date'].' 23:59:59';
    $row->save();

    return $row;
}

function listingRoute(string $kind): string
{
    return $kind === 'allocations' ? 'budget.index' : 'budget.requests.index';
}

test('budget request date filters include the whole local day and exclude neighboring days', function () {
    foreach (['2026-11-02 05:59:59', '2026-11-02 06:00:00', '2026-11-03 02:00:00', '2026-11-03 05:59:59', '2026-11-03 06:00:00'] as $created) {
        $row = listingRow($this, 'requests');
        $row->created_at = $created;
        $row->save();
    }
    $this->get(route('budget.requests.index', ['from' => '2026-11-02', 'to' => '2026-11-02']))
        ->assertInertia(fn ($page) => $page->where('requests.total', 3)->where('summary.total.count', 3));
});

test('budget listings combine filters with exact summaries before pagination', function ($kind, $approved, $rejected) {
    listingRow($this, $kind, ['date' => '2026-06-01']);
    listingRow($this, $kind, ['status' => $approved, 'amount' => '0.20']);
    listingRow($this, $kind, ['status' => $rejected, 'currency' => 'USD', 'amount' => '15.99']);
    foreach (range(1, 21) as $i) {
        listingRow($this, $kind, ['amount' => '1.01']);
    }
    listingRow($this, $kind, ['federation_id' => $this->otherFederation->id, 'amount' => '999.00']);
    listingRow($this, $kind, ['name' => 'Hospedaje', 'amount' => '999.00']);
    listingRow($this, $kind, ['date' => '2026-05-31', 'amount' => '999.00']);
    listingRow($this, $kind, ['date' => '2026-07-01', 'amount' => '999.00']);
    $filters = ['q' => ' transporte ', 'from' => '2026-06-01', 'to' => '2026-06-30', 'federation_id' => $this->federation->id, 'status' => 'pending'];
    $this->get(route(listingRoute($kind), $filters))->assertOk()->assertInertia(fn ($page) => $page
        ->where('filters.q', 'transporte')->where($kind.'.total', 22)->has($kind.'.data', 20)
        ->where('summary.total.count', 24)->where('summary.total.NIO', '21.51')->where('summary.total.USD', '15.99')
        ->where('summary.pending.NIO', '21.31')->where('summary.'.$approved.'.NIO', '0.20')->where('summary.'.$rejected.'.USD', '15.99')
        ->where($kind.'.next_page_url', fn ($url) => str_contains($url, 'status=pending') && str_contains($url, 'from=2026-06-01') && str_contains($url, 'federation_id='.$this->federation->id) && str_contains($url, 'q=transporte')));
    $this->get(route(listingRoute($kind), [...$filters, 'page' => 2]))->assertInertia(fn ($page) => $page->has($kind.'.data', 2)->where('summary.total.NIO', '21.51'));
    $this->get(route(listingRoute($kind), [...$filters, 'status' => $approved]))->assertInertia(fn ($page) => $page->has($kind.'.data', 1)->where('summary.total.count', 24));
})->with([['allocations', 'accepted', 'cancelled'], ['requests', 'approved', 'rejected']]);

test('budget listings default to current year and include zero totals', function ($kind) {
    listingRow($this, $kind, ['date' => '2025-12-31']);
    $this->get(route(listingRoute($kind)))->assertInertia(fn ($page) => $page
        ->where('filters.from', '2026-01-01')->where('filters.to', '2026-12-31')
        ->has($kind.'.data', 0)->where('summary.total.count', 0)->where('summary.pending.NIO', '0.00')->where('summary.pending.USD', '0.00'));
})->with(['allocations', 'requests']);

test('budget listings reject malformed filters', function ($kind) {
    foreach ([['status' => 'unknown'], ['from' => '2026-07-01', 'to' => '2026-06-01'], ['from' => 'invalid', 'to' => '2026-06-01'], ['from' => '2026-06-01'], ['q' => str_repeat('x', 256)], ['federation_id' => 'invalid']] as $filters) {
        $this->getJson(route(listingRoute($kind), $filters))->assertUnprocessable();
    }
})->with(['allocations', 'requests']);

test('budget listings scope rows summaries and federation options to the user', function ($kind, $permission) {
    listingRow($this, $kind);
    listingRow($this, $kind, ['federation_id' => $this->otherFederation->id, 'amount' => '999.00']);
    $restricted = User::factory()->create();
    $restricted->givePermissionTo(Permission::findOrCreate($permission));
    $restricted->federations()->attach($this->federation);
    $this->actingAs($restricted)->get(route(listingRoute($kind)))->assertInertia(fn ($page) => $page
        ->has($kind.'.data', 1)->where('summary.total.NIO', '0.10')->has('federations', 1)->where('federations.0.id', $this->federation->id));
    $this->getJson(route(listingRoute($kind), ['federation_id' => $this->otherFederation->id]))->assertUnprocessable();
    $restricted->federations()->detach();
    $this->get(route(listingRoute($kind)))->assertInertia(fn ($page) => $page->has($kind.'.data', 0)->has('federations', 0)->where('summary.total.count', 0));
})->with([['allocations', 'budget.view'], ['requests', 'budget.view'], ['requests', 'competition-expenses.view']]);

test('allocation search includes its reference', function () {
    $row = listingRow($this, 'allocations', ['name' => 'Concepto distinto']);
    $this->get(route('budget.index', ['q' => strtolower($row->reference)]))->assertInertia(fn ($page) => $page->has('allocations.data', 1));
});

test('budget name search treats wildcard characters literally', function ($kind) {
    listingRow($this, $kind, ['name' => 'Plan 10%_!']);
    listingRow($this, $kind, ['name' => 'Plan 1000']);
    $this->get(route(listingRoute($kind), ['q' => '%_!']))->assertInertia(fn ($page) => $page->has($kind.'.data', 1)->where('summary.total.count', 1));
})->with(['allocations', 'requests']);

test('budget listing filters work independently', function ($kind, $approved) {
    listingRow($this, $kind, ['date' => '2026-06-01']);
    listingRow($this, $kind, ['date' => '2026-06-30', 'federation_id' => $this->otherFederation->id, 'name' => 'Hospedaje', 'status' => $approved]);
    listingRow($this, $kind, ['date' => '2026-07-01', 'status' => $approved]);
    foreach ([['q' => 'transporte'], ['federation_id' => $this->federation->id], ['status' => $approved]] as $filter) {
        $this->get(route(listingRoute($kind), $filter))->assertInertia(fn ($page) => $page->has($kind.'.data', 2));
    }
    $this->get(route(listingRoute($kind), ['from' => '2026-06-01', 'to' => '2026-06-01']))->assertInertia(fn ($page) => $page->has($kind.'.data', 1));
})->with([['allocations', 'accepted'], ['requests', 'approved']]);

test('financial analytics separate simulation currencies statuses and complete filtered pages', function ($kind, $accepted) {
    foreach (range(1, 21) as $index) {
        listingRow($this, $kind, ['amount' => '0.10']);
    }
    listingRow($this, $kind, ['amount' => '0.20', 'status' => $accepted]);
    listingRow($this, $kind, ['currency' => 'USD', 'amount' => '9.99']);
    $simulated = listingRow($this, $kind, ['amount' => '555.55']);
    ($kind === 'requests' ? $simulated->competition : $simulated)->update(['is_simulated' => true]);
    listingRow($this, $kind, ['federation_id' => $this->otherFederation->id, 'amount' => '900.00']);
    listingRow($this, $kind, ['name' => 'Otro concepto', 'amount' => '900.00']);
    listingRow($this, $kind, ['date' => '2025-12-31', 'amount' => '900.00']);
    $filters = ['from' => '2026-01-01', 'to' => '2026-12-31', 'q' => 'transporte', 'federation_id' => $this->federation->id, 'status' => 'pending'];
    foreach ([1, 2] as $page) {
        $this->get(route(listingRoute($kind), [...$filters, 'page' => $page]))->assertInertia(fn ($page) => $page
            ->has('analytics.sets.real.NIO.monthly', 12)
            ->where('analytics.sets.real.NIO.monthly.0.pending', '0.00')
            ->where('analytics.sets.real.NIO.monthly.5.pending', '2.10')
            ->where('analytics.sets.real.NIO.monthly.5.'.$accepted, '0.20')
            ->where('analytics.sets.real.NIO.states.0.count', 21)
            ->where('analytics.sets.real.NIO.federations.0.amount', '2.30')
            ->where('analytics.sets.real.USD.federations.0.amount', '9.99')
            ->where('analytics.sets.simulated.NIO.federations.0.amount', '555.55'));
    }
})->with([['allocations', 'accepted'], ['requests', 'approved']]);

test('financial ranking includes other federations and stable name ties', function ($kind) {
    foreach (range(1, 8) as $number) {
        $federation = Federation::factory()->create(['name' => "Federación $number"]);
        listingRow($this, $kind, ['federation_id' => $federation->id, 'amount' => '1.01']);
    }
    $this->get(route(listingRoute($kind)))->assertInertia(fn ($page) => $page
        ->has('analytics.sets.real.NIO.federations', 7)
        ->where('analytics.sets.real.NIO.federations.0.name', 'Federación 1')
        ->where('analytics.sets.real.NIO.federations.5.name', 'Federación 6')
        ->where('analytics.sets.real.NIO.federations.6.name', 'Otras')
        ->where('analytics.sets.real.NIO.federations.6.amount', '2.02'));
    $this->reader->syncPermissions([Permission::findOrCreate('budget.view')]);
    $this->reader->federations()->attach($this->federation);
    $this->get(route(listingRoute($kind)))->assertInertia(fn ($page) => $page
        ->has('analytics.sets.real.NIO.federations', 0)
        ->where('analytics.sets.real.NIO.states.0.count', 0));
})->with(['allocations', 'requests']);

test('request analytics use institutional month boundaries and distinguish state counts', function () {
    foreach (['2026-06-01 05:59:59', '2026-06-01 06:00:00'] as $date) {
        $row = listingRow($this, 'requests', ['status' => 'rejected']);
        $row->forceFill(['created_at' => $date])->save();
    }
    $this->get(route('budget.requests.index'))->assertInertia(fn ($page) => $page
        ->where('analytics.sets.real.NIO.monthly.4.rejected', '0.10')
        ->where('analytics.sets.real.NIO.monthly.5.rejected', '0.10')
        ->where('analytics.sets.real.NIO.states.2.count', 2));
});
