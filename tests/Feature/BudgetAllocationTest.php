<?php

use App\Models\BudgetAllocation;
use App\Models\Federation;
use App\Models\User;
use App\Notifications\BudgetAssigned;
use App\Services\FederationAnnualReport;
use Illuminate\Support\Carbon;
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

test('authorized users can download a real allocation pdf and print its signature form', function (string $currency) {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create']);
    $data = budgetData($federation, ['reference' => 'PRUEBA-PDF', 'concept' => '<script>alert("test")</script>', 'observations' => 'Observación de prueba']);
    $federation->bankAccounts()->first()->update(['currency' => $currency]);
    $this->actingAs($creator)->post(route('budget.store'), $data)->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    $recipient = budgetUser(['budget.view'], $federation);
    foreach ([$creator, $recipient] as $user) {
        $response = $this->actingAs($user)->get(route('budget.pdf', $allocation))
            ->assertOk()->assertHeader('Content-Type', 'application/pdf')
            ->assertHeader('Content-Disposition', 'attachment; filename="asignacion-prueba-pdf.pdf"');
        expect($response->getContent())->toStartWith('%PDF-');
        $this->get(route('budget.print', $allocation))->assertOk()
            ->assertSee('PRUEBA-PDF')->assertSee($federation->name)
            ->assertSee($currency === 'USD' ? 'US$' : 'C$')
            ->assertSee('TRANSFERENCIA-DEMO')->assertSee('0000123456')
            ->assertSee('Responsable ficticio DAF')->assertSee('Observación de prueba')
            ->assertDontSee('Historial del movimiento')->assertSee('Pendiente')
            ->assertSee('Formato para firma · pendiente de validación')
            ->assertSee('<script>alert("test")')->assertDontSee('<script>alert("test")</script>', false);
    }
    expect($allocation->refresh()->status)->toBe('pending')->and($allocation->events()->count())->toBe(1);
})->with(['NIO', 'USD']);

test('allocation signature forms fit one page with maximum text', function (string $status, string $currency) {
    $federation = Federation::factory()->create(['name' => str_repeat('Federación ', 25)]);
    $this->actingAs(budgetUser(['budget.view-all', 'budget.create']));
    $this->post(route('budget.store'), budgetData($federation))->assertSessionHasNoErrors();
    $allocation = BudgetAllocation::firstOrFail();
    $allocation->update([
        'status' => $status, 'currency' => $currency,
        'concept' => str_repeat('Concepto largo ', 333), 'observations' => str_repeat('Observación extensa ', 250),
        'daf_responsible' => str_repeat('Responsable ', 21),
        'planning_responsible' => str_repeat('Responsable ', 21),
        'federation_followup_responsible' => str_repeat('Responsable ', 21),
        'accounting_analyst' => str_repeat('Analista ', 28),
        'bank_name' => str_repeat('Banco ', 42), 'account_holder' => str_repeat('Titular ', 31),
        'destination_account' => str_repeat('1', 100), 'check_number' => str_repeat('2', 100),
        'transfer_number' => str_repeat('3', 100),
    ]);
    $response = $this->get(route('budget.pdf', $allocation))->assertOk();
    preg_match_all('~/Type\s*/Page\b~', $response->getContent(), $pages);
    expect($pages[0])->toHaveCount(1);
    $this->get(route('budget.print', $allocation))->assertOk()
        ->assertSee('Resumen; texto completo en el sistema')
        ->assertDontSee('Historial del movimiento')
        ->assertSee('Firma y sello');
    expect($allocation->refresh()->concept)->toBe(str_repeat('Concepto largo ', 333));
})->with(['pending', 'accepted', 'cancelled'])->with(['NIO', 'USD']);

test('allocation documents reject guests other federations and users without budget permissions', function (string $endpoint) {
    $federation = Federation::factory()->create();
    $creator = budgetUser(['budget.view-all', 'budget.create']);
    $this->actingAs($creator)->post(route('budget.store'), budgetData($federation));
    $allocation = BudgetAllocation::firstOrFail();
    foreach ([budgetUser(['budget.view'], Federation::factory()->create()), budgetUser([], $federation)] as $user) {
        $this->actingAs($user)->get(route($endpoint, $allocation))->assertForbidden();
    }
    auth()->logout();
    $this->get(route($endpoint, $allocation))->assertRedirect(route('login'));
})->with(['budget.pdf', 'budget.print']);

test('budget dates and years obey the historical window', function () {
    $this->travelTo(Carbon::parse('2026-10-18 12:00:00'));
    $federation = Federation::factory()->create();
    $this->actingAs(budgetUser(['budget.view-all', 'budget.create']));
    foreach ([
        ['period_year' => 2015], ['period_year' => 2027],
        ['rendered_year' => 2015], ['rendered_year' => 2027],
        ['issued_on' => '2015-12-31'], ['issued_on' => '2027-01-01'],
    ] as $override) {
        $this->post(route('budget.store'), budgetData($federation, $override))->assertSessionHasErrors(array_key_first($override));
    }
    foreach ([2016, 2026] as $year) {
        $this->post(route('budget.store'), budgetData($federation, ['period_year' => $year, 'rendered_year' => $year, 'issued_on' => $year.'-12-31']))->assertSessionHasNoErrors();
    }
    $this->travelBack();
});
