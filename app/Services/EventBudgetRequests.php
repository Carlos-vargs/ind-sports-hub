<?php

namespace App\Services;

use App\Models\Competition;
use App\Models\CompetitionBudgetRequest;
use App\Models\User;
use App\Notifications\EventBudgetRequested;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class EventBudgetRequests
{
    public function eligible(Competition $competition)
    {
        $covered = CompetitionBudgetRequest::where('competition_id', $competition->id)
            ->where(fn ($q) => $q->where('status', 'pending')->orWhere(fn ($q) => $q->where('status', 'approved')->whereHas('allocation', fn ($a) => $a->where('status', '!=', 'cancelled'))))
            ->get(['expenses'])->flatMap(fn ($request) => array_column($request->expenses, 'id'))->unique();

        return $competition->expenses()->whereNull('voided_at')->whereNull('budget_allocation_id')
            ->where('kind', 'planned')->whereNotIn('id', $covered)->orderBy('id')->get();
    }

    public function submit(Competition $competition, User $user, array $data): CompetitionBudgetRequest
    {
        return DB::transaction(function () use ($competition, $user, $data) {
            Competition::whereKey($competition->id)->lockForUpdate()->firstOrFail();
            $previous = CompetitionBudgetRequest::where('request_key', $data['request_key'])->first();
            if ($previous) {
                if ($previous->competition_id !== $competition->id || $previous->requested_by !== $user->id || $previous->currency !== $data['currency'] || $previous->notes !== ($data['notes'] ?? null) || EventExpenseFunding::cents($previous->amount) !== EventExpenseFunding::cents($data['expected_amount'])) {
                    throw ValidationException::withMessages(['request_key' => 'La clave de envío ya se utilizó en otra solicitud.']);
                }

                return $previous;
            }
            $expenses = $this->eligible($competition)->where('currency', $data['currency']);
            $amount = $expenses->sum(fn ($expense) => EventExpenseFunding::cents($expense->amount));
            if ($expenses->isEmpty() || $amount <= 0 || $amount > 99999999999999) {
                throw ValidationException::withMessages(['currency' => 'No hay gastos presupuestados disponibles o su total excede el monto permitido. Guarda los gastos y revisa las solicitudes existentes.']);
            }
            if ($amount !== EventExpenseFunding::cents($data['expected_amount'])) {
                throw ValidationException::withMessages(['expected_amount' => 'Los gastos cambiaron desde la última consulta. Recarga y revisa el total antes de enviar.']);
            }
            unset($data['expected_amount']);
            // The submitted detail stays unchanged when expenses are corrected later.
            $record = CompetitionBudgetRequest::create([
                'competition_id' => $competition->id, 'requested_by' => $user->id, ...$data,
                'amount' => EventExpenseFunding::money($amount),
                'expenses' => $expenses->map(fn ($e) => $e->only('id', 'concept', 'amount', 'currency', 'notes', 'lock_version'))->values()->all(),
            ]);
            app(CompetitionRecords::class)->audit($competition, $user->id, 'budget-requested', null, ['budget_request_id' => $record->id, 'currency' => $record->currency, 'amount' => $record->amount], 'Solicitud de presupuesto para la actividad');
            User::permission(['budget.create'])->get()->filter(fn ($recipient) => $recipient->can('budget.view-all'))
                ->each(fn ($recipient) => $recipient->notify(new EventBudgetRequested($record)));

            return $record;
        });
    }
}
