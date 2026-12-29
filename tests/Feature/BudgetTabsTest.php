<?php

use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Models\User;
use App\Services\EventExpenseFunding;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Permission;

function budgetTabsFixture(bool $expenses = true): array
{
    $user = User::factory()->create();
    foreach (['budget.view-all', ...($expenses ? ['competition-expenses.view'] : [])] as $name) {
        $user->givePermissionTo(Permission::findOrCreate($name));
    }
    $federation = Federation::factory()->create();
    $allocation = BudgetAllocation::create(['federation_id' => $federation->id, 'reference' => 'TEST-TABS', 'amount' => '100.00', 'currency' => 'NIO', 'issued_on' => '2026-09-01', 'period_year' => 2026, 'period_month' => 9, 'concept' => 'Fondos ficticios', 'status' => 'accepted', 'created_by' => $user->id]);
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Evento ficticio', 'calendar_year' => 2026]);

    return [$user, $allocation, $event];
}

test('budget defaults to document and normalizes unavailable tabs without exposing expenses', function () {
    [$user, $allocation] = budgetTabsFixture(false);
    $this->actingAs($user)->get(route('budget.show', $allocation))->assertInertia(fn ($page) => $page->where('activeTab', 'document')->where('expenseFunding.movements', null)->where('expenseFunding.expenses', null));
    foreach (['breakdown', 'invalid'] as $tab) {
        $this->get(route('budget.show', [$allocation, 'tab' => $tab]))->assertInertia(fn ($page) => $page->where('activeTab', 'document'));
    }
    $this->get(route('budget.show', [$allocation, 'tab' => 'history']))->assertInertia(fn ($page) => $page->where('activeTab', 'history')->has('allocation.events'));
});

test('budget expenses and movements paginate independently while preserving tab and query', function () {
    [$user, $allocation, $event] = budgetTabsFixture();
    $rows = collect(range(1, 13))->map(fn ($number) => ['concept' => 'Gasto ficticio '.$number, 'amount' => '1.00', 'currency' => 'NIO', 'kind' => 'executed', 'budget_allocation_id' => $allocation->id])->all();
    app(EventExpenseFunding::class)->run($event, $user->id, (string) Str::uuid(), $rows);
    $this->actingAs($user)->get(route('budget.show', [$allocation, 'tab' => 'breakdown', 'expenses_page' => 2]))->assertInertia(fn ($page) => $page->where('activeTab', 'breakdown')->where('expenseFunding.expenses.current_page', 2)->has('expenseFunding.expenses.data', 1)->where('expenseFunding.movements.current_page', 1)->has('expenseFunding.movements.data', 12)->where('expenseFunding.expenses.prev_page_url', fn ($url) => str_contains($url, 'tab=breakdown')));
    $this->get(route('budget.show', [$allocation, 'tab' => 'history', 'movements_page' => 2]))->assertInertia(fn ($page) => $page->where('activeTab', 'history')->has('expenseFunding.movements.data', 1)->has('expenseFunding.expenses.data', 12)->where('expenseFunding.available', '87.00'));
});

test('breakdown retains pending and voided expenses and history retains reassigned charges', function () {
    [$user, $allocation, $event] = budgetTabsFixture();
    $service = app(EventExpenseFunding::class);
    $row = ['concept' => 'Concepto original', 'amount' => '30.00', 'currency' => 'NIO', 'kind' => 'executed', 'budget_allocation_id' => $allocation->id];
    $service->run($event, $user->id, (string) Str::uuid(), [$row]);
    $expense = $event->expenses()->first();
    $next = $allocation->replicate();
    $next->reference = 'TEST-OTHER';
    $next->save();
    $service->run($event, $user->id, (string) Str::uuid(), [[...$row, 'id' => $expense->id, 'lock_version' => $expense->lock_version, 'concept' => 'Concepto corregido', 'budget_allocation_id' => $next->id, 'reason' => 'Corrección ficticia']]);
    $service->run($event, $user->id, (string) Str::uuid(), [[...$row, 'amount' => '150.00']]);
    $pending = CompetitionExpense::latest('id')->first();
    $service->run($event, $user->id, (string) Str::uuid(), [[...$row, 'id' => $pending->id, 'amount' => '150.00', 'lock_version' => $pending->lock_version, 'reason' => 'Anulación ficticia', 'void' => true]]);
    $this->actingAs($user)->get(route('budget.show', [$allocation, 'tab' => 'breakdown']))->assertInertia(fn ($page) => $page->has('expenseFunding.expenses.data', 1)->where('expenseFunding.expenses.data.0.id', $pending->id)->where('expenseFunding.expenses.data.0.voided_at', fn ($value) => $value !== null)->has('expenseFunding.movements.data', 2)->where('expenseFunding.movements.data.1.snapshot.concept', 'Concepto original')->where('expenseFunding.consumed', '0.00')->where('expenseFunding.available', '100.00'));
    $other = User::factory()->create();
    $other->givePermissionTo(Permission::findOrCreate('budget.view'));
    $this->actingAs($other)->get(route('budget.show', $allocation))->assertForbidden();
});
