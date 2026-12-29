<?php

use App\Models\BudgetAllocation;
use App\Models\Federation;
use App\Models\User;
use App\Services\FederationAnnualReport;
use Database\Seeders\UseCaseRoleSeeder;

beforeEach(function () {
    $this->seed(UseCaseRoleSeeder::class);
});

test('athlete federation filter is institutional and own data remain scoped', function () {
    $federation = Federation::factory()->create();
    $manager = User::factory()->create();
    $manager->assignRole('Encargado de federación');
    $manager->federations()->attach($federation);
    $this->actingAs($manager)->get('/athletes')->assertInertia(fn ($page) => $page->where('canFilterFederation', false));
    $planner = User::factory()->create();
    $planner->assignRole('Planificación IND');
    $this->actingAs($planner)->get('/athletes')->assertInertia(fn ($page) => $page->where('canFilterFederation', true));
});

test('assignment destination payload includes configured active accounts in their currency and federation context', function () {
    $federation = Federation::factory()->create(['name' => 'AAA Federación', 'bank_codes' => ['bac', 'banpro']]);
    $other = Federation::factory()->create(['name' => 'BBB Federación', 'bank_codes' => ['bac']]);
    $nio = $federation->bankAccounts()->create(bankRow(['bank_code' => 'banpro']));
    $usd = $federation->bankAccounts()->create(bankRow(['bank_code' => 'bac', 'account_number' => 'USD-0001', 'currency' => 'USD']));
    $federation->bankAccounts()->create(bankRow(['account_number' => 'ARCHIVADA', 'is_active' => false]));
    $federation->bankAccounts()->create(bankRow(['bank_code' => 'lafise', 'account_number' => 'BANCO-FUERA']));
    $outside = $other->bankAccounts()->create(bankRow(['bank_code' => 'bac', 'account_number' => 'OTRA-0001']));
    $user = User::factory()->create();
    $user->assignRole('Responsable financiero IND');
    $this->actingAs($user)->get('/budget/create?federation_id='.$federation->id)->assertOk()->assertInertia(fn ($page) => $page
        ->where('selectedFederationId', $federation->id)->has('federations.0.bank_accounts', 2)
        ->where('federations.0.bank_accounts.0.id', $nio->id)->where('federations.0.bank_accounts.1.id', $usd->id)
        ->where('federations.0.bank_accounts.1.currency', 'USD')->has('federations.1.bank_accounts', 1)
        ->where('federations.1.bank_accounts.0.id', $outside->id)->missing('federations.0.bank_accounts.0.updated_by'));
    $this->get('/budget/create?federation_id=999999')->assertSessionHasErrors('federation_id');
});

test('every monetary field rejects letters exponents negatives and excess decimals', function (string $invalid) {
    $federation = Federation::factory()->create();
    $finance = User::factory()->create();
    $finance->assignRole('Responsable financiero IND');
    $data = budgetData($federation);
    $this->actingAs($finance)->post('/budget', [...$data, 'amount' => $invalid, 'rendered_amount' => $invalid])->assertSessionHasErrors(['amount', 'rendered_amount']);
    $manager = User::factory()->create();
    $manager->assignRole('Encargado de federación');
    $manager->federations()->attach($federation);
    $this->actingAs($manager)->post('/competitions', competitionData($federation, ['executed_amount' => $invalid, 'referee_payment' => $invalid]))->assertSessionHasErrors(['executed_amount', 'referee_payment']);
    expect(BudgetAllocation::count())->toBe(0);
})->with(['abc', '100 córdobas', '-1', '1e3', '1.234', '1,000.00', '1000000000000']);

test('USD assignment uses server account currency and annual totals do not mix currencies', function () {
    $federation = Federation::factory()->create();
    $finance = User::factory()->create();
    $finance->assignRole('Responsable financiero IND');
    $data = budgetData($federation, ['amount' => '0.10', 'rendered_amount' => '0.00']);
    $usd = $federation->bankAccounts()->create(bankRow(['account_number' => 'USD-0001', 'currency' => 'USD']));
    $this->actingAs($finance)->post('/budget', [...$data, 'bank_account_id' => $usd->id, 'currency' => 'NIO'])->assertSessionHasErrors('currency');
    foreach ([$data, [...$data, 'bank_account_id' => $usd->id, 'amount' => '0.20']] as $input) {
        $this->post('/budget', $input)->assertSessionHasNoErrors();
    }
    $movements = BudgetAllocation::orderBy('id')->get();
    expect($movements->pluck('currency')->all())->toBe(['NIO', 'USD']);
    $recipient = User::factory()->create();
    $recipient->assignRole('Encargado de federación');
    $recipient->federations()->attach($federation);
    foreach ($movements as $movement) {
        $this->actingAs($recipient)->post('/budget/'.$movement->id.'/accept')->assertSessionHasNoErrors();
    }
    $report = app(FederationAnnualReport::class)->build($federation, now()->year);
    expect($report['accepted_budget'])->toBe('0.10')->and($report['accepted_budget_usd'])->toBe('0.20');
});
