<?php

use App\Models\BudgetAllocation;
use App\Models\Federation;
use App\Models\User;
use App\Notifications\BudgetAssigned;
use App\Services\FederationAnnualReport;
use Spatie\Permission\Models\Permission;

function budgetUser(array $permissions, ?Federation $federation = null): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), $permissions));
    if ($federation) {
        $user->federations()->attach($federation);
    }

    return $user;
}

function budgetData(Federation $federation, array $override = []): array
{
    $federation->update(['bank_codes' => ['banpro']]);
    $account = $federation->bankAccounts()->firstOrCreate(['bank_code' => 'banpro', 'account_number' => '0000123456'], ['holder' => $federation->name, 'currency' => 'NIO', 'is_active' => true]);

    return ['bank_account_id' => $account->id, 'federation_id' => $federation->id, 'amount' => '292622.22', 'issued_on' => now()->toDateString(),
        'period_year' => now()->year, 'period_month' => 9, 'concept' => 'Asignación ficticia para pruebas',
        'rendered_year' => now()->year, 'rendered_month' => 8, 'transfer_number' => 'TRANSFERENCIA-DEMO',
        'daf_responsible' => 'Responsable ficticio DAF', ...$override];
}

test('ind creates an audited allocation and notifies assigned federation recipients', function () {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create']);
    $recipient = budgetUser(['budget.view', 'budget.accept'], $federation);
    $unrelated = budgetUser(['budget.view', 'budget.accept'], Federation::factory()->create());
    $this->actingAs($creator)->post(route('budget.store'), budgetData($federation))->assertSessionHasNoErrors()->assertRedirect();
    $allocation = BudgetAllocation::firstOrFail();
    expect($allocation->amount)->toBe('292622.22')->and($allocation->status)->toBe('pending')
        ->and($allocation->created_by)->toBe($creator->id)->and($allocation->events()->count())->toBe(1)
        ->and($allocation->events()->first()->to_status)->toBe('pending')
        ->and($recipient->unreadNotifications()->where('type', BudgetAssigned::class)->count())->toBe(1)
        ->and($unrelated->notifications()->count())->toBe(0);
    $this->actingAs($recipient)->get(route('budget.show', $allocation))->assertOk()->assertInertia(fn ($page) => $page->where('canAccept', true)->where('allocation.daf_responsible', 'Responsable ficticio DAF'));
    expect($recipient->unreadNotifications()->count())->toBe(0);
});

test('only assigned federation can accept with exact audit and no repeated transitions', function () {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create', 'budget.accept']);
    $recipient = budgetUser(['budget.view', 'budget.accept'], $federation);
    $this->actingAs($creator)->post(route('budget.store'), budgetData($federation));
    $allocation = BudgetAllocation::firstOrFail();
    $this->post(route('budget.accept', $allocation))->assertForbidden();
    $this->actingAs(budgetUser(['budget.view', 'budget.accept'], Federation::factory()->create()))->post(route('budget.accept', $allocation))->assertForbidden();
    $this->actingAs($recipient)->post(route('budget.accept', $allocation), ['observations' => 'Recepción ficticia'])->assertSessionHasNoErrors();
    expect($allocation->refresh()->status)->toBe('accepted')->and($allocation->accepted_by)->toBe($recipient->id)
        ->and($allocation->accepted_at)->not->toBeNull()->and($allocation->events()->count())->toBe(2);
    $this->post(route('budget.accept', $allocation))->assertSessionHasErrors('state');
    expect($allocation->events()->count())->toBe(2);
});

test('annual budget sums only accepted period allocations with decimal precision and excludes cancellations', function () {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create', 'budget.cancel']);
    $recipient = budgetUser(['budget.view', 'budget.accept'], $federation);
    foreach (['0.10', '0.20', '10.99'] as $amount) {
        $this->actingAs($creator)->post(route('budget.store'), budgetData($federation, ['amount' => $amount]))->assertSessionHasNoErrors();
        $this->actingAs($recipient)->post(route('budget.accept', BudgetAllocation::latest('id')->first()))->assertSessionHasNoErrors();
    }
    $this->actingAs($creator)->post(route('budget.store'), budgetData($federation, ['amount' => '999.99']))->assertSessionHasNoErrors();
    $this->post(route('budget.store'), budgetData($federation, ['amount' => '123.45', 'period_year' => now()->year - 1]))->assertSessionHasNoErrors();
    expect(BudgetAllocation::acceptedTotal($federation->id, now()->year))->toBe('11.29');
    $first = BudgetAllocation::orderBy('id')->first();
    $this->post(route('budget.cancel', $first), ['observations' => 'Anulación ficticia'])->assertSessionHasNoErrors();
    expect(app(FederationAnnualReport::class)->build($federation, now()->year)['accepted_budget'])->toBe('11.19')
        ->and($first->refresh()->accepted_by)->toBe($recipient->id)->and($first->events()->count())->toBe(3);
    $this->post(route('budget.cancel', $first), ['observations' => 'Otra anulación'])->assertSessionHasErrors('state');
    $this->actingAs($recipient)->post(route('budget.accept', $first))->assertSessionHasErrors('state');
});

test('budget read list and transitions enforce permission and federation scope', function () {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create']);
    $this->actingAs($creator)->post(route('budget.store'), budgetData($federation));
    $allocation = BudgetAllocation::firstOrFail();
    $outside = budgetUser(['budget.view', 'budget.accept'], Federation::factory()->create());
    $this->actingAs($outside)->get(route('budget.show', $allocation))->assertForbidden();
    $this->get(route('budget.index'))->assertInertia(fn ($page) => $page->has('allocations.data', 0));
    $this->post(route('budget.cancel', $allocation), ['observations' => 'No permitido'])->assertForbidden();
    $this->actingAs(budgetUser(['budget.create']))->post(route('budget.store'), budgetData($federation))->assertForbidden();
    $this->actingAs(User::factory()->create())->get(route('budget.index'))->assertForbidden();
});

test('budget validates positive fixed precision amount unique references and paired rendered period', function () {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create', 'budget.cancel']);
    foreach (['0', '-1', '1.001', '1,000', '1e3', '9999999999999.99'] as $amount) {
        $this->actingAs($creator)->post(route('budget.store'), budgetData($federation, ['amount' => $amount]))->assertSessionHasErrors('amount');
    }
    $this->post(route('budget.store'), budgetData($federation, ['reference' => 'DEMO-REF']))->assertSessionHasNoErrors();
    $this->post(route('budget.store'), budgetData($federation, ['reference' => 'DEMO-REF']))->assertSessionHasErrors('reference');
    $this->post(route('budget.store'), budgetData($federation, ['rendered_year' => null]))->assertSessionHasErrors('rendered_year');
    $this->post(route('budget.cancel', BudgetAllocation::first()), ['observations' => ''])->assertSessionHasErrors('observations');
    expect(BudgetAllocation::count())->toBe(1);
});
