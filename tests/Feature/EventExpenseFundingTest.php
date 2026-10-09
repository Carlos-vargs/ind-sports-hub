<?php

use App\Models\BudgetAllocation;
use App\Models\BudgetExpenseMovement;
use App\Models\Competition;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Models\User;
use App\Services\EventExpenseFunding;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Spatie\Permission\Models\Permission;

function fundingSetup(): array
{
    $federation = Federation::factory()->create();
    $user = User::factory()->create();
    foreach (['federations.access-all', 'competition-expenses.manage', 'competition-expenses.view', 'competitions.view', 'budget.view-all', 'budget.cancel'] as $name) {
        $user->givePermissionTo(Permission::findOrCreate($name));
    }
    $event = Competition::create(['federation_id' => $federation->id, 'title' => 'Evento ficticio', 'calendar_year' => 2026]);
    $allocation = BudgetAllocation::create(['federation_id' => $federation->id, 'reference' => 'TEST-'.Str::uuid(), 'amount' => '100.00', 'rendered_amount' => '80.00', 'currency' => 'NIO', 'issued_on' => '2025-01-01', 'period_year' => 2025, 'period_month' => 1, 'concept' => 'Fondos ficticios', 'status' => 'accepted', 'created_by' => $user->id]);

    return [$event, $allocation, $user];
}

function fundingRow(BudgetAllocation $allocation, array $override = []): array
{
    return ['concept' => 'Transporte ficticio', 'amount' => '60.00', 'currency' => 'NIO', 'kind' => 'executed', 'notes' => '', 'budget_allocation_id' => $allocation->id, ...$override];
}

test('funding consumes accepted balances across years without deducting rendered amounts and replays safely', function () {
    [$event, $allocation, $user] = fundingSetup();
    $service = app(EventExpenseFunding::class);
    $key = (string) Str::uuid();
    $result = $service->run($event, $user->id, $key, [fundingRow($allocation)]);
    expect($result['created'])->toBe(1)->and($service->balance($allocation))->toBe(['consumed' => '60.00', 'available' => '40.00']);
    expect($allocation->fresh()->amount)->toBe('100.00')->and($allocation->fresh()->rendered_amount)->toBe('80.00');
    expect($service->run($event, $user->id, $key, [fundingRow($allocation)])['replayed'])->toBeTrue();
    expect(BudgetExpenseMovement::count())->toBe(1)->and(CompetitionExpense::count())->toBe(1);
    expect(fn () => $service->run($event, $user->id, $key, [fundingRow($allocation, ['amount' => '1.00'])]))->toThrow(ValidationException::class);
});

test('insufficient funds and unassigned execution stay pending and planned costs never consume funds', function () {
    [$event,$allocation,$user] = fundingSetup();
    $service = app(EventExpenseFunding::class);
    $summary = $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($allocation), fundingRow($allocation, ['concept' => 'Hospedaje', 'amount' => '50.00']), fundingRow($allocation, ['kind' => 'planned', 'amount' => '90.00']), fundingRow($allocation, ['budget_allocation_id' => null, 'amount' => '10.00'])]);
    expect($summary['pending'])->toBe(2)->and(BudgetExpenseMovement::count())->toBe(1)->and($service->balance($allocation)['available'])->toBe('40.00');
    expect($service->eventTotals($event)['pending_NIO'])->toBe('60.00');
});

test('corrections reassign with immutable reversals and annulment restores funds', function () {
    [$event,$allocation,$user] = fundingSetup();
    $service = app(EventExpenseFunding::class);
    $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($allocation)]);
    $expense = $event->expenses()->first();
    $next = $allocation->replicate();
    $next->reference = 'OTHER-'.Str::uuid();
    $next->save();
    $row = fundingRow($next, ['id' => $expense->id, 'lock_version' => $expense->lock_version, 'amount' => '30.25', 'reason' => 'Corrección ficticia']);
    $service->run($event, $user->id, (string) Str::uuid(), [$row]);
    expect($service->balance($allocation)['available'])->toBe('100.00')->and($service->balance($next)['available'])->toBe('69.75');
    $row['lock_version'] = $expense->fresh()->lock_version;
    $row['void'] = true;
    $row['reason'] = 'Anulación ficticia';
    $service->run($event, $user->id, (string) Str::uuid(), [$row]);
    expect($service->balance($next)['available'])->toBe('100.00')->and($expense->fresh()->voided_at)->not->toBeNull()->and(BudgetExpenseMovement::count())->toBe(4);
    expect(fn () => BudgetExpenseMovement::first()->update(['amount' => '1.00']))->toThrow(LogicException::class);
    expect(fn () => BudgetExpenseMovement::first()->delete())->toThrow(LogicException::class);
});

test('the complete batch rejects foreign currency federation status and simulation before writing', function (string $field, mixed $value) {
    [$event,$allocation,$user] = fundingSetup();
    $service = app(EventExpenseFunding::class);
    if ($field === 'federation_id') {
        $value = Federation::factory()->create()->id;
    }
    $invalid = $allocation->replicate();
    $invalid->reference = 'INVALID-'.Str::uuid();
    $invalid->$field = $value;
    $invalid->save();
    expect(fn () => $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($allocation), fundingRow($invalid)]))->toThrow(ValidationException::class);
    expect(CompetitionExpense::count())->toBe(0)->and(BudgetExpenseMovement::count())->toBe(0)->and($event->changes()->count())->toBe(0);
})->with([['currency', 'USD'], ['federation_id', null], ['status', 'pending'], ['is_simulated', true]]);

test('stale corrections fail without reversing and cancelling a consumed allocation is blocked', function () {
    [$event,$allocation,$user] = fundingSetup();
    $service = app(EventExpenseFunding::class);
    $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($allocation)]);
    $expense = $event->expenses()->first();
    expect(fn () => $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($allocation, ['id' => $expense->id, 'lock_version' => 0, 'reason' => 'Dato obsoleto'])]))->toThrow(ValidationException::class);
    $this->actingAs($user)->post(route('budget.cancel', $allocation), ['observations' => 'Cancelar'])->assertSessionHasErrors('state');
    expect($allocation->fresh()->status)->toBe('accepted')->and(BudgetExpenseMovement::count())->toBe(1);
});

test('expense endpoints paginate and enforce permissions scope and revision requirements', function () {
    [$event,$allocation,$user] = fundingSetup();
    $this->actingAs($user)->post(route('competitions.expenses.batch', $event), ['request_key' => (string) Str::uuid(), 'rows' => [fundingRow($allocation)]])->assertSessionHasNoErrors();
    $expense = $event->expenses()->first();
    $this->getJson(route('competitions.expenses.index', $event))->assertOk()->assertJsonPath('expenses.per_page', 12)->assertJsonPath('allocations.0.available', '40.00');
    $this->post(route('competitions.expenses.batch', $event), ['request_key' => (string) Str::uuid(), 'rows' => [fundingRow($allocation, ['id' => $expense->id, 'reason' => 'Sin versión'])]])->assertSessionHasErrors();
    $other = User::factory()->create();
    $other->givePermissionTo(Permission::findOrCreate('competition-expenses.manage'));
    $this->actingAs($other)->getJson(route('competitions.expenses.index', $event))->assertForbidden();
    $this->post(route('competitions.expenses.batch', $event), ['request_key' => (string) Str::uuid(), 'rows' => [fundingRow($allocation)]])->assertForbidden();
});

test('real annual budgets and consumption exclude simulated funding', function () {
    [$event,$allocation,$user] = fundingSetup();
    $service = app(EventExpenseFunding::class);
    $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($allocation)]);
    $event->is_simulated = true;
    $event->save();
    $simulated = $allocation->replicate();
    $simulated->reference = 'SIM-'.Str::uuid();
    $simulated->is_simulated = true;
    $simulated->save();
    $service->run($event, $user->id, (string) Str::uuid(), [fundingRow($simulated)]);
    expect(BudgetAllocation::acceptedTotal($event->federation_id, 2025))->toBe('100.00')->and($service->annualSummary($event->federation_id, 2025)['consumed_NIO'])->toBe('60.00');
});
