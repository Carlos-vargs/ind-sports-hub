<?php

namespace App\Services;

use App\Models\BudgetAllocation;
use App\Models\BudgetExpenseMovement;
use App\Models\Competition;
use App\Models\CompetitionExpense;
use App\Support\BudgetExchange;
use App\Support\MoneyRules;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class EventExpenseFunding
{
    public static function cents(string $amount): int
    {
        $negative = str_starts_with($amount, '-');
        $parts = explode('.', ltrim($amount, '-'));

        return ($negative ? -1 : 1) * ((int) $parts[0] * 100 + (int) str_pad($parts[1] ?? '', 2, '0'));
    }

    public static function money(int $cents): string
    {
        return ($cents < 0 ? '-' : '').intdiv(abs($cents), 100).'.'.str_pad((string) (abs($cents) % 100), 2, '0', STR_PAD_LEFT);
    }

    public function balance(BudgetAllocation $allocation): array
    {
        $used = 0;
        foreach ($allocation->movements()->get(['kind', 'amount']) as $movement) {
            $used += ($movement->kind === 'charge' ? 1 : -1) * self::cents($movement->amount);
        }

        return ['consumed' => self::money($used), 'available' => self::money(self::cents($allocation->amount) - $used)];
    }

    public function annualSummary(int $federationId, int $year): array
    {
        $summary = [];
        foreach (['NIO', 'USD'] as $currency) {
            $allocations = BudgetAllocation::where('federation_id', $federationId)->where('period_year', $year)->where('currency', $currency)->where('status', 'accepted')->where('is_simulated', false)->get();
            $used = $allocations->sum(fn ($allocation) => self::cents($this->balance($allocation)['consumed']));
            $summary['consumed_'.$currency] = self::money($used);
            $summary['available_'.$currency] = self::money(self::cents(BudgetAllocation::acceptedTotal($federationId, $year, $currency)) - $used);
            $expenses = CompetitionExpense::whereHas('competition', fn ($query) => $query->where('federation_id', $federationId)->where('calendar_year', $year)->where('is_simulated', false))->whereNull('voided_at')->where('kind', 'executed')->where('currency', $currency);
            $summary['executed_'.$currency] = self::money(self::cents((string) (clone $expenses)->sum('amount')));
            $summary['pending_'.$currency] = self::money(self::cents((string) (clone $expenses)->where('funding_status', 'pending')->sum('amount')));
        }

        return $summary;
    }

    public function eventTotals(Competition $competition): array
    {
        $totals = [];
        foreach ($competition->expenses()->whereNull('voided_at')->distinct()->pluck('currency') as $currency) {
            $totals['linked_'.$currency] = '0.00';
            $totals['pending_'.$currency] = '0.00';
        }

        return [...$totals, ...$competition->expenses()->whereNull('voided_at')->where('kind', 'executed')
            ->selectRaw('funding_status, currency, SUM(amount) as total')->groupBy('funding_status', 'currency')->get()
            ->mapWithKeys(fn ($row) => [$row->funding_status.'_'.$row->currency => self::money(self::cents((string) $row->total))])->all()];
    }

    public function options(Competition $competition)
    {
        return BudgetAllocation::where('federation_id', $competition->federation_id)->where('is_simulated', $competition->is_simulated)
            ->where('status', 'accepted')->orderByDesc('period_year')->orderByDesc('id')->get()
            ->map(fn ($allocation) => [...$allocation->only('id', 'reference', 'amount', 'currency', 'period_year', 'period_month', 'is_simulated', 'exchange_rate'), ...$this->balance($allocation)]);
    }

    public function run(Competition $competition, int $actor, string $requestKey, array $rows): array
    {
        Validator::make(['request_key' => $requestKey, 'rows' => $rows], [
            'request_key' => ['required', 'uuid'], 'rows' => ['required', 'array', 'min:1', 'max:100'],
            'rows.*.id' => ['nullable', 'integer', 'distinct'], 'rows.*.lock_version' => ['nullable', 'integer', 'min:0'],
            'rows.*.concept' => ['required', 'string', 'max:255'], 'rows.*.amount' => ['required', ...MoneyRules::amount()],
            'rows.*.currency' => ['required', 'in:NIO,USD'], 'rows.*.kind' => ['required', 'in:planned,executed'],
            'rows.*.notes' => ['nullable', 'string', 'max:5000'], 'rows.*.budget_allocation_id' => ['nullable', 'integer'],
            'rows.*.reason' => ['nullable', 'string', 'max:5000'], 'rows.*.void' => ['sometimes', 'boolean'],
        ])->validate();
        $fingerprint = hash('sha256', json_encode($rows, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));

        return DB::transaction(function () use ($competition, $actor, $requestKey, $rows, $fingerprint) {
            $event = Competition::whereKey($competition->id)->lockForUpdate()->firstOrFail();
            $previous = $event->changes()->where('action', 'expense-batch')->where('after->request_key', $requestKey)->first();
            if ($previous) {
                if ($previous->after['fingerprint'] !== $fingerprint) {
                    throw ValidationException::withMessages(['request_key' => 'La solicitud ya se utilizó con otros gastos.']);
                }

                return [...$previous->after['summary'], 'replayed' => true];
            }
            $existing = $event->expenses()->whereIn('id', array_filter(array_column($rows, 'id')))->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $allocationIds = collect($rows)->pluck('budget_allocation_id')->merge($existing->pluck('budget_allocation_id'))->filter()->unique()->sort()->values();
            $allocations = BudgetAllocation::with('fundingRequest')->whereIn('id', $allocationIds)->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $before = [];
            // Validate the complete batch before any reversal or write.
            foreach ($rows as $index => $row) {
                if ($id = $row['id'] ?? null) {
                    $expense = $existing->get($id);
                    if (! $expense || $expense->voided_at || (isset($row['lock_version']) && $expense->lock_version !== (int) $row['lock_version'])) {
                        throw ValidationException::withMessages(["rows.$index.id" => 'El gasto no pertenece al evento, fue anulado o cambió. Recarga antes de corregirlo.']);
                    }
                    if (blank($row['reason'] ?? null)) {
                        throw ValidationException::withMessages(["rows.$index.reason" => 'Indica el motivo de la corrección o anulación.']);
                    }
                    $before[] = $expense->toArray();
                } elseif ($row['void'] ?? false) {
                    throw ValidationException::withMessages(["rows.$index.id" => 'Solo se pueden anular gastos guardados.']);
                }
                if (($row['void'] ?? false) === true) {
                    continue;
                }
                if ($allocationId = $row['budget_allocation_id'] ?? null) {
                    $allocation = $allocations->get($allocationId);
                    if (! $allocation || $allocation->status !== 'accepted' || $allocation->federation_id !== $event->federation_id || ($allocation->currency !== $row['currency'] && ! $allocation->exchange_rate) || $allocation->is_simulated !== $event->is_simulated) {
                        throw ValidationException::withMessages(["rows.$index.budget_allocation_id" => 'Elige una asignación aceptada de esta federación y tipo real/simulado, con moneda compatible o tasa de conversión registrada.']);
                    }
                }
            }
            $available = $allocations->mapWithKeys(fn ($allocation) => [$allocation->id => self::cents($this->balance($allocation)['available'])])->all();
            $sequence = 0;
            foreach ($rows as $row) {
                $expense = $existing->get($row['id'] ?? null);
                if ($expense?->funding_status === 'linked') {
                    $charge = BudgetExpenseMovement::where('competition_expense_id', $expense->id)->where('budget_allocation_id', $expense->budget_allocation_id)->where('kind', 'charge')->latest('id')->firstOrFail();
                    $this->movement($expense, $actor, $requestKey, $sequence++, 'reversal', $row['reason'], $expense->toArray(), self::cents($charge->amount), $allocations[$expense->budget_allocation_id]);
                    $available[$expense->budget_allocation_id] += self::cents($charge->amount);
                }
            }
            $summary = ['created' => 0, 'updated' => 0, 'voided' => 0, 'pending' => 0, 'warnings' => []];
            $after = [];
            foreach ($rows as $index => $row) {
                $expense = $existing->get($row['id'] ?? null) ?? new CompetitionExpense;
                $wasExisting = $expense->exists;
                if ($row['void'] ?? false) {
                    $expense->update(['voided_at' => now(), 'voided_by' => $actor, 'void_reason' => $row['reason'], 'lock_version' => $expense->lock_version + 1]);
                    $summary['voided']++;
                } else {
                    $data = Arr::only($row, ['concept', 'amount', 'currency', 'kind', 'notes', 'budget_allocation_id']);
                    $data['budget_allocation_id'] = $row['budget_allocation_id'] ?? null;
                    $data['funding_status'] = $row['kind'] === 'planned' ? 'not_applicable' : 'pending';
                    $amount = self::cents((string) $row['amount']);
                    $allocationId = $data['budget_allocation_id'];
                    if ($allocationId) {
                        $amount = $this->chargeCents($row, $allocations[$allocationId]);
                    }
                    if ($row['kind'] === 'executed' && $allocationId && $available[$allocationId] >= $amount) {
                        $data['funding_status'] = 'linked';
                        $available[$allocationId] -= $amount;
                    }
                    $expense->fill([...$data, 'competition_id' => $event->id, 'recorded_by' => $actor, 'lock_version' => ($expense->lock_version ?? 0) + 1])->save();
                    $summary[$wasExisting ? 'updated' : 'created']++;
                    if ($expense->funding_status === 'linked') {
                        $this->movement($expense, $actor, $requestKey, $sequence++, 'charge', filled($row['reason'] ?? null) ? $row['reason'] : 'Registro de gasto ejecutado', $expense->toArray(), $amount, $allocations[$allocationId]);
                    } elseif ($expense->funding_status === 'pending') {
                        $summary['pending']++;
                        $summary['warnings'][] = ['row' => $index, 'expense_id' => $expense->id, 'message' => $allocationId ? 'Saldo insuficiente; guardado pendiente de vinculación.' : 'Guardado sin asignación; pendiente de vinculación.'];
                    }
                }
                $after[] = $expense->fresh()->toArray();
            }
            app(CompetitionRecords::class)->audit($event, $actor, 'expense-batch', ['rows' => $before], ['rows' => $after, 'request_key' => $requestKey, 'fingerprint' => $fingerprint, 'summary' => $summary], 'Registro y conciliación de gastos');

            return [...$summary, 'replayed' => false];
        });
    }

    private function chargeCents(array $row, BudgetAllocation $allocation): int
    {
        $amount = self::cents((string) $row['amount']);
        if ($row['currency'] === $allocation->currency) {
            return $amount;
        }
        $convert = fn ($cents) => BudgetExchange::convert($cents, $row['currency'], $allocation->currency, $allocation->exchange_rate);
        $total = 0;
        // Distribute the last cent across the submitted detail so its charges equal the converted total.
        foreach ($allocation->fundingRequest?->expenses ?? [] as $expense) {
            if ($expense['currency'] !== $row['currency']) {
                continue;
            }
            $previous = $total;
            $total += self::cents($expense['amount']);
            if ($expense['id'] === (int) ($row['id'] ?? 0) && self::cents($expense['amount']) === $amount) {
                return $convert($total) - $convert($previous);
            }
        }

        return $convert($amount);
    }

    private function movement(CompetitionExpense $expense, int $actor, string $key, int $sequence, string $kind, string $reason, array $snapshot, int $amount, BudgetAllocation $allocation): void
    {
        BudgetExpenseMovement::create(['budget_allocation_id' => $expense->budget_allocation_id, 'competition_expense_id' => $expense->id,
            'recorded_by' => $actor, 'kind' => $kind, 'amount' => self::money($amount), 'operation_key' => $key, 'sequence' => $sequence,
            'reason' => $reason, 'snapshot' => [...$snapshot, 'allocation_currency' => $allocation->currency, 'allocation_amount' => self::money($amount), 'exchange_rate' => $allocation->exchange_rate], 'created_at' => now()]);
    }
}
