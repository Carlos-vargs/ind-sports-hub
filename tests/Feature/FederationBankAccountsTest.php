<?php

use App\Models\BudgetAllocation;
use App\Models\Federation;
use App\Models\User;
use Spatie\Permission\Models\Permission;

function bankManager(Federation $federation, bool $ind = false): User
{
    $user = User::factory()->create();
    $user->givePermissionTo(Permission::findOrCreate('federations.update'));
    $user->federations()->attach($federation);
    if ($ind) {
        $user->givePermissionTo(array_map(fn ($name) => Permission::findOrCreate($name), ['budget.view-all', 'budget.create']));
    }

    return $user;
}
function bankRow(array $overrides = []): array
{
    return ['id' => null, 'bank_code' => 'banpro', 'account_number' => '00001234', 'holder' => 'Federación ficticia', 'label' => 'Cuenta operativa', 'currency' => 'NIO', 'is_active' => true, ...$overrides];
}

test('federation config supports many banks and accounts without exposing another federation', function () {
    $federation = Federation::factory()->create();
    $user = bankManager($federation);
    $this->actingAs($user)->get(route('federations.bank-accounts.edit', $federation))->assertOk();
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['banpro', 'bac'], 'accounts' => [bankRow(), bankRow(['account_number' => '00005678']), bankRow(['bank_code' => 'bac'])]])->assertSessionHasNoErrors();
    expect($federation->bankAccounts()->count())->toBe(3)->and($federation->fresh()->bank_codes)->toBe(['banpro', 'bac']);
    $other = Federation::factory()->create();
    $this->get(route('federations.bank-accounts.edit', $other))->assertForbidden();
    $this->put(route('federations.bank-accounts.update', $other), ['bank_codes' => [], 'accounts' => []])->assertForbidden();
    $this->actingAs(User::factory()->create())->get(route('federations.bank-accounts.edit', $federation))->assertForbidden();
});

test('bank config rejects unknown institutions duplicates invalid accounts and foreign ids', function () {
    $federation = Federation::factory()->create();
    $user = bankManager($federation);
    $this->actingAs($user)->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['inventado'], 'accounts' => [bankRow(['account_number' => 'Texto cualquiera con espacios'])]])->assertSessionHasErrors(['bank_codes.0', 'accounts.0.bank_code', 'accounts.0.account_number']);
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['banpro'], 'accounts' => [bankRow(), bankRow()]])->assertSessionHasErrors('accounts.1.account_number');
    $outside = Federation::factory()->create()->bankAccounts()->create(bankRow());
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['banpro'], 'accounts' => [bankRow(['id' => $outside->id])]])->assertSessionHasErrors('accounts.0.id');
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => [], 'accounts' => 'invalid'])->assertSessionHasErrors('accounts');
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['banpro'], 'accounts' => [bankRow(['bank_code' => ['banpro'], 'account_number' => ['1234']])]])->assertSessionHasErrors(['accounts.0.bank_code', 'accounts.0.account_number']);
    expect($federation->bankAccounts()->count())->toBe(0);
});

test('budget requires an active destination belonging to the federation and preserves its snapshot', function () {
    $federation = Federation::factory()->create();
    $user = bankManager($federation, true);
    $this->actingAs($user)->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['banpro'], 'accounts' => [bankRow()]])->assertSessionHasNoErrors();
    $account = $federation->bankAccounts()->first();
    $data = ['federation_id' => $federation->id, 'bank_account_id' => $account->id, 'amount' => '10.25', 'issued_on' => '2026-10-04', 'period_year' => 2026, 'period_month' => 10, 'concept' => 'Prueba ficticia'];
    $this->post(route('budget.store'), [...$data, 'bank_name' => 'Banco arbitrario'])->assertSessionHasErrors('bank_name');
    $foreign = Federation::factory()->create()->bankAccounts()->create(bankRow());
    $this->post(route('budget.store'), [...$data, 'bank_account_id' => $foreign->id])->assertSessionHasErrors('bank_account_id');
    $this->post(route('budget.store'), $data)->assertSessionHasNoErrors();
    $movement = BudgetAllocation::firstOrFail();
    expect($movement->bank_account_id)->toBe($account->id)->and($movement->bank_name)->toBe('Banpro')->and($movement->destination_account)->toBe('00001234')->and($movement->account_holder)->toBe('Federación ficticia');
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => ['banpro'], 'accounts' => [bankRow(['id' => $account->id, 'account_number' => '00999999', 'holder' => 'Nuevo titular', 'is_active' => false])]])->assertSessionHasNoErrors();
    expect($movement->fresh()->destination_account)->toBe('00001234')->and($movement->fresh()->account_holder)->toBe('Federación ficticia');
    $this->post(route('budget.store'), $data)->assertSessionHasErrors('bank_account_id');
    $account->refresh()->update(['is_active' => true, 'currency' => 'USD']);
    $this->post(route('budget.store'), $data)->assertSessionHasNoErrors();
    expect(BudgetAllocation::latest('id')->first()->currency)->toBe('USD');
    $this->put(route('federations.bank-accounts.update', $federation), ['bank_codes' => [], 'accounts' => []])->assertSessionHasNoErrors();
    expect($account->fresh()->is_active)->toBeFalse()->and(BudgetAllocation::count())->toBe(2);
});
