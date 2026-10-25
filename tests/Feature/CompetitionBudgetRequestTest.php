<?php

use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\CompetitionBudgetRequest;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Models\User;
use App\Notifications\EventBudgetRequested;
use App\Services\EventExpenseFunding;
use Database\Seeders\UseCaseRoleSeeder;
use Illuminate\Support\Str;

beforeEach(function () {
    $this->withoutVite();
    $this->seed(UseCaseRoleSeeder::class);
    $this->federation = Federation::factory()->create(['bank_codes' => ['banpro']]);
    $this->event = Competition::create(['federation_id' => $this->federation->id, 'title' => 'Actividad ficticia', 'calendar_year' => 2026]);
    $this->manager = User::factory()->create();
    $this->manager->assignRole('Encargado de federación');
    $this->manager->federations()->attach($this->federation);
    $this->finance = User::factory()->create();
    $this->finance->assignRole('Responsable financiero IND');
    $this->expenses = collect(['0.10', '0.20'])->map(fn ($amount) => $this->event->expenses()->create(['concept' => 'Gasto futuro', 'amount' => $amount, 'currency' => 'NIO', 'kind' => 'planned', 'recorded_by' => $this->manager->id]));
    $this->account = $this->federation->bankAccounts()->create(['bank_code' => 'banpro', 'account_number' => '0000123456', 'holder' => 'Federación ficticia', 'currency' => 'NIO', 'is_active' => true]);
    $this->data = ['request_key' => (string) Str::uuid(), 'currency' => 'NIO', 'notes' => 'Solicitud ficticia', 'expected_amount' => '0.30'];
    $this->url = route('competitions.expenses.budget-requests.store', $this->event);
    $this->actingAs($this->manager);
});

function approvalData($test, array $overrides = []): array
{
    return ['funding_request_id' => CompetitionBudgetRequest::latest('id')->firstOrFail()->id, 'federation_id' => $test->federation->id,
        'bank_account_id' => $test->account->id, 'amount' => '0.30', 'issued_on' => now()->toDateString(),
        'period_year' => now()->year, 'period_month' => now()->month, 'concept' => 'Presupuesto de actividad', ...$overrides];
}

test('submission snapshots exact saved planned expenses across pages and notifies ind once', function () {
    foreach (range(1, 13) as $number) {
        $this->event->expenses()->create(['concept' => 'Previsión '.$number, 'amount' => '1.00', 'currency' => 'NIO', 'kind' => 'planned']);
    }
    $this->data['expected_amount'] = '13.30';
    $this->event->expenses()->create(['concept' => 'Ejecutado', 'amount' => '99.99', 'currency' => 'NIO', 'kind' => 'executed']);
    $this->event->expenses()->create(['concept' => 'Dólares', 'amount' => '50.00', 'currency' => 'USD', 'kind' => 'planned']);
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $record = CompetitionBudgetRequest::firstOrFail();
    expect($record->amount)->toBe('13.30')->and(count($record->expenses))->toBe(15)->and($record->status)->toBe('pending')
        ->and(CompetitionBudgetRequest::count())->toBe(1)->and(BudgetAllocation::count())->toBe(0)
        ->and($this->finance->notifications()->where('type', EventBudgetRequested::class)->count())->toBe(1);
    $this->expenses[0]->update(['amount' => '4.00']);
    expect($record->fresh()->expenses[0]['amount'])->toBe('0.10');
    $this->getJson(route('competitions.expenses.index', $this->event))->assertJsonPath('requestable.0.currency', 'USD')->assertJsonPath('requestable.0.amount', '50.00');
    $this->get(route('budget.requests.show', $record))->assertOk()->assertInertia(fn ($page) => $page->where('canReview', false));
});

test('requests require current totals and cannot duplicate covered expenses or cross federations', function () {
    $this->post($this->url, [...$this->data, 'expected_amount' => '0.29'])->assertSessionHasErrors('expected_amount');
    expect(CompetitionBudgetRequest::count())->toBe(0);
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $this->post($this->url, [...$this->data, 'request_key' => (string) Str::uuid()])->assertSessionHasErrors('currency');
    $other = User::factory()->create();
    $other->assignRole('Encargado de federación');
    $this->actingAs($other)->post($this->url, $this->data)->assertForbidden();
    $this->get(route('budget.requests.show', CompetitionBudgetRequest::firstOrFail()))->assertForbidden();
    $this->get(route('budget.requests.index'))->assertInertia(fn ($page) => $page->has('requests.data', 0));
    $this->actingAs(User::factory()->create())->post($this->url, $this->data)->assertForbidden();
});

test('approval creates one allocation in the requested currency then acceptance links planned expenses without charges', function () {
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $record = CompetitionBudgetRequest::firstOrFail();
    $this->post(route('budget.store'), approvalData($this))->assertForbidden();
    $this->actingAs($this->finance)->get(route('budget.create', ['funding_request_id' => $record->id]))->assertOk()->assertInertia(fn ($page) => $page->where('fundingRequest.amount', '0.30'));
    $this->post(route('budget.store'), approvalData($this, ['amount' => '1.00']))->assertSessionHasErrors('amount');
    $dollarAccount = $this->federation->bankAccounts()->create(['bank_code' => 'banpro', 'account_number' => 'USD001', 'holder' => 'Federación ficticia', 'currency' => 'USD', 'is_active' => true]);
    $this->post(route('budget.store'), approvalData($this, ['bank_account_id' => $dollarAccount->id]))->assertSessionHasErrors('amount');
    $this->post(route('budget.store'), approvalData($this))->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    $this->get(route('budget.show', $allocation))->assertOk()->assertInertia(fn ($page) => $page->where('fundingRequestId', $record->id));
    expect($record->fresh()->status)->toBe('approved')->and($record->fresh()->budget_allocation_id)->toBe($allocation->id)->and($allocation->status)->toBe('pending');
    $this->post(route('budget.store'), approvalData($this))->assertSessionHasErrors('funding_request_id');
    expect(BudgetAllocation::count())->toBe(1)->and(CompetitionExpense::whereNotNull('budget_allocation_id')->count())->toBe(0);
    $this->actingAs($this->manager)->post(route('budget.accept', $allocation))->assertSessionHasNoErrors();
    expect(CompetitionExpense::where('budget_allocation_id', $allocation->id)->count())->toBe(2)
        ->and($allocation->movements()->count())->toBe(0)->and(app(EventExpenseFunding::class)->balance($allocation)['available'])->toBe('0.30');
    // A future expense only consumes money when explicitly changed to executed.
    $expense = $this->expenses[0]->fresh();
    $this->post(route('competitions.expenses.batch', $this->event), ['request_key' => (string) Str::uuid(), 'rows' => [[...$expense->only('id', 'lock_version', 'concept', 'amount', 'currency', 'budget_allocation_id'), 'kind' => 'executed', 'reason' => 'Gasto realizado']]])->assertSessionHasNoErrors();
    expect(app(EventExpenseFunding::class)->balance($allocation)['available'])->toBe('0.20');
});

test('rejection requires ind and a reason and releases expenses for a new request', function () {
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $record = CompetitionBudgetRequest::firstOrFail();
    $url = route('budget.requests.reject', $record);
    $this->post($url, ['review_notes' => 'Rechazo'])->assertForbidden();
    $this->actingAs($this->finance)->post($url)->assertSessionHasErrors('review_notes');
    $this->post($url, ['review_notes' => 'Corregir detalle'])->assertSessionHasNoErrors();
    $this->post($url, ['review_notes' => 'Repetido'])->assertSessionHasErrors('review_notes');
    $this->post(route('budget.store'), approvalData($this))->assertSessionHasErrors('funding_request_id');
    $this->actingAs($this->manager)->post($this->url, [...$this->data, 'request_key' => (string) Str::uuid()])->assertSessionHasNoErrors();
    expect(CompetitionBudgetRequest::count())->toBe(2)->and($record->fresh()->review_notes)->toBe('Corregir detalle');
});

test('cancelled allocations release planned expenses without touching financial history', function () {
    $this->post($this->url, $this->data);
    $this->actingAs($this->finance)->post(route('budget.store'), approvalData($this))->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    $this->actingAs($this->manager)->post(route('budget.accept', $allocation))->assertSessionHasNoErrors();
    $this->actingAs($this->finance)->post(route('budget.cancel', $allocation), ['observations' => 'Asignación anulada'])->assertSessionHasNoErrors();
    expect(CompetitionExpense::whereNotNull('budget_allocation_id')->count())->toBe(0)->and($allocation->events()->count())->toBe(3);
    $this->actingAs($this->manager)->post($this->url, [...$this->data, 'request_key' => (string) Str::uuid()])->assertSessionHasNoErrors();
});

test('sports readers without expense access cannot see budget request audit amounts', function () {
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $reader = User::factory()->create();
    $reader->assignRole('Moderador de federación');
    $reader->federations()->attach($this->federation);
    $this->actingAs($reader)->get(route('competitions.show', $this->event))->assertOk()
        ->assertInertia(fn ($page) => $page->where('canViewExpenses', false)->has('changes', 0));
    $this->get(route('budget.requests.show', CompetitionBudgetRequest::firstOrFail()))->assertForbidden();
});

test('simulated activity requests preserve simulated allocations and exclude real annual funds', function () {
    $this->event->update(['is_simulated' => true]);
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $this->actingAs($this->finance)->post(route('budget.store'), approvalData($this))->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    expect($allocation->is_simulated)->toBeTrue();
    $this->actingAs($this->manager)->post(route('budget.accept', $allocation))->assertSessionHasNoErrors();
    expect(BudgetAllocation::acceptedTotal($this->federation->id, now()->year))->toBe('0.00');
});

test('nio requests can be assigned to usd only accounts with equivalent charges and exact reversals', function () {
    $this->account->update(['is_active' => false]);
    $dollars = $this->federation->bankAccounts()->create(['bank_code' => 'banpro', 'account_number' => 'USD-ONLY', 'holder' => 'Federación ficticia', 'currency' => 'USD', 'is_active' => true]);
    $this->expenses[0]->update(['amount' => '100.00']);
    $this->expenses[1]->update(['amount' => '50.00']);
    $this->data['expected_amount'] = '150.00';
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $source = CompetitionBudgetRequest::firstOrFail();
    $this->actingAs($this->finance)->get(route('budget.create', ['funding_request_id' => $source->id]))->assertOk()
        ->assertInertia(fn ($page) => $page->where('fundingRequest.equivalents.USD', '4.10')->where('fundingRequest.exchange_rate', '36.6243')->has('federations.0.bank_accounts', 1));
    $this->post(route('budget.store'), approvalData($this, ['bank_account_id' => $dollars->id, 'amount' => '150.00']))->assertSessionHasErrors('amount');
    $this->post(route('budget.store'), approvalData($this, ['bank_account_id' => $dollars->id, 'amount' => '4.10', 'exchange_rate' => '1.0000']))->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    expect($allocation->amount)->toBe('4.10')->and($allocation->currency)->toBe('USD')->and($allocation->exchange_rate)->toBe('36.6243')
        ->and($source->fresh()->amount)->toBe('150.00')->and($source->fresh()->currency)->toBe('NIO');
    $this->actingAs($this->manager)->post(route('budget.accept', $allocation))->assertSessionHasNoErrors();
    expect($this->event->expenses()->where('budget_allocation_id', $allocation->id)->count())->toBe(2)->and($allocation->movements()->count())->toBe(0);
    $rows = $this->event->expenses()->get()->map(fn ($expense) => [...$expense->only('id', 'lock_version', 'concept', 'amount', 'currency', 'budget_allocation_id'), 'kind' => 'executed', 'reason' => 'Gasto realizado'])->all();
    $this->post(route('competitions.expenses.batch', $this->event), ['request_key' => (string) Str::uuid(), 'rows' => $rows])->assertSessionHasNoErrors();
    $funding = app(EventExpenseFunding::class);
    expect($funding->balance($allocation)['available'])->toBe('0.00')->and($allocation->movements()->pluck('amount')->all())->toBe(['2.73', '1.37']);
    $expense = $this->expenses[0]->fresh();
    $this->post(route('competitions.expenses.batch', $this->event), ['request_key' => (string) Str::uuid(), 'rows' => [[...$expense->only('id', 'lock_version', 'concept', 'amount', 'currency', 'kind', 'budget_allocation_id'), 'void' => true, 'reason' => 'Anulación ficticia']]])->assertSessionHasNoErrors();
    expect($funding->balance($allocation)['available'])->toBe('2.73')->and($allocation->movements()->latest('id')->first()->snapshot['currency'])->toBe('NIO')
        ->and($allocation->movements()->latest('id')->first()->snapshot['allocation_currency'])->toBe('USD');
});

test('usd requests can be assigned in nio and distribute rounding across the original detail', function () {
    $this->event->expenses()->update(['currency' => 'USD', 'amount' => '0.01']);
    $this->event->expenses()->create(['concept' => 'Tercer gasto', 'currency' => 'USD', 'amount' => '0.01', 'kind' => 'planned']);
    $this->data['currency'] = 'USD';
    $this->data['expected_amount'] = '0.03';
    $this->post($this->url, $this->data)->assertSessionHasNoErrors();
    $this->actingAs($this->finance)->post(route('budget.store'), approvalData($this, ['amount' => '1.10']))->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    expect($allocation->currency)->toBe('NIO')->and($allocation->amount)->toBe('1.10')->and($allocation->exchange_rate)->toBe('36.6243');
    $this->actingAs($this->manager)->post(route('budget.accept', $allocation))->assertSessionHasNoErrors();
    foreach ($this->event->expenses()->orderByDesc('id')->get() as $expense) {
        $this->post(route('competitions.expenses.batch', $this->event), ['request_key' => (string) Str::uuid(), 'rows' => [[...$expense->only('id', 'lock_version', 'concept', 'amount', 'currency', 'budget_allocation_id'), 'kind' => 'executed', 'reason' => 'Gasto realizado']]])->assertSessionHasNoErrors();
    }
    expect($allocation->movements()->pluck('amount')->all())->toBe(['0.37', '0.36', '0.37'])->and(app(EventExpenseFunding::class)->balance($allocation)['available'])->toBe('0.00')
        ->and($this->event->expenses()->where('funding_status', 'linked')->count())->toBe(3);
});
