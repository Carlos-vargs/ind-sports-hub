<?php

namespace Database\Seeders;

use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\FederationSourceRecord;
use App\Models\User;
use App\Services\EventExpenseFunding;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use RuntimeException;

class WeightliftingDemoBudgetSeeder extends Seeder
{
    public const SOURCE = 'weightlifting-demo-budget-2026';

    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new RuntimeException('El presupuesto ficticio solo puede cargarse en local/testing.');
        }
        DB::transaction(function () {
            $reference = FederationSourceRecord::where('source', WeightliftingDemoEventSeeder::SOURCE)->where('external_key', 'event')->first();
            if (! $reference || $reference->model_type !== Competition::class) {
                throw new RuntimeException('Falta la referencia del evento de demostración.');
            }
            $event = Competition::whereKey($reference->model_id)->lockForUpdate()->firstOrFail();
            if (! $event->is_simulated) {
                throw new RuntimeException('El evento no está identificado como simulación.');
            }
            $previous = FederationSourceRecord::where('source', self::SOURCE)->where('external_key', 'allocation')->first();
            if ($previous) {
                if ($previous->model_type !== BudgetAllocation::class || ! BudgetAllocation::find($previous->model_id)) {
                    throw new RuntimeException('Falta la asignación ficticia; requiere conciliación.');
                }
                $this->command?->info('Presupuesto de demostración existente; cambios manuales conservados.');

                return;
            }
            $actor = User::role('Administrador')->orderBy('id')->first();
            if (! $actor || ! $actor->can('budget.create')) {
                throw new RuntimeException('Falta un administrador existente autorizado.');
            }
            $expenses = $event->expenses()->where('kind', 'executed')->whereNull('voided_at')->orderBy('id')->lockForUpdate()->get();
            $cents = $expenses->sum(fn ($expense) => EventExpenseFunding::cents($expense->amount));
            if ($expenses->count() !== 6 || $cents !== 4800000 || $expenses->contains(fn ($expense) => $expense->funding_status === 'linked')) {
                throw new RuntimeException('Los gastos simulados requieren conciliación antes de vincular presupuesto.');
            }
            $allocation = BudgetAllocation::create(['federation_id' => $event->federation_id, 'reference' => 'DEMO-PESAS-2026', 'amount' => '50000.00',
                'currency' => 'NIO', 'issued_on' => '2026-09-01', 'period_year' => 2026, 'period_month' => 9, 'is_simulated' => true,
                'concept' => 'DEMOSTRACIÓN: fondos ficticios para Copa de Pesas 2026. No representan una asignación real IND.',
                'status' => 'accepted', 'created_by' => $actor->id, 'accepted_by' => $actor->id, 'accepted_at' => now()]);
            $allocation->events()->create(['user_id' => $actor->id, 'to_status' => 'accepted', 'observations' => 'Carga local de demostración autorizada; no hay movimiento bancario.']);
            $rows = $expenses->map(fn ($expense) => [...$expense->only('id', 'lock_version', 'concept', 'amount', 'currency', 'kind', 'notes'),
                'budget_allocation_id' => $allocation->id, 'reason' => 'DEMOSTRACIÓN: vinculación a fondos simulados.'])->all();
            app(EventExpenseFunding::class)->run($event, $actor->id, (string) Str::uuid(), $rows);
            FederationSourceRecord::create(['source' => self::SOURCE, 'external_key' => 'allocation', 'model_type' => BudgetAllocation::class,
                'model_id' => $allocation->id, 'fingerprint' => hash('sha256', json_encode($allocation->toArray())), 'provenance' => ['file' => 'seeder ficticio', 'location' => self::class]]);
            $this->command?->info('Presupuesto ficticio: NIO 50.000; consumo NIO 48.000; saldo NIO 2.000.');
        });
    }
}
