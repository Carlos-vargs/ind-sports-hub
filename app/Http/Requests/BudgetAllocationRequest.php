<?php

namespace App\Http\Requests;

use App\Support\DateLimits;
use App\Support\MoneyRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BudgetAllocationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('budget.create') && $this->user()->can('budget.view-all');
    }

    public function rules(): array
    {
        $rules = [
            'funding_request_id' => ['nullable', 'integer', 'exists:competition_budget_requests,id'],
            'federation_id' => ['required', 'integer', 'exists:federations,id'],
            'reference' => ['nullable', 'string', 'max:100', Rule::unique('budget_allocations')],
            'amount' => MoneyRules::amount(true),
            'rendered_amount' => MoneyRules::amount(),
            'currency' => ['prohibited'], 'bank_name' => ['prohibited'], 'destination_account' => ['prohibited'],
            'bank_account_id' => ['required', 'integer', Rule::exists('federation_bank_accounts', 'id')->where('federation_id', $this->input('federation_id'))->where('is_active', true)->whereIn('currency', ['NIO', 'USD'])],
            'issued_on' => ['required', 'date_format:Y-m-d', DateLimits::dateRule()],
            'period_year' => ['required', 'integer', DateLimits::yearRange()],
            'period_month' => ['required', 'integer', 'between:1,12'],
            'rendered_year' => ['nullable', 'required_with:rendered_month', 'integer', DateLimits::yearRange()],
            'rendered_month' => ['nullable', 'required_with:rendered_year', 'integer', 'between:1,12'],
            'concept' => ['required', 'string', 'max:5000'], 'observations' => ['nullable', 'string', 'max:5000'],
            'check_number' => ['nullable', 'string', 'max:100'], 'transfer_number' => ['nullable', 'string', 'max:100'],
        ];
        foreach (['daf_responsible', 'planning_responsible', 'federation_followup_responsible', 'accounting_analyst'] as $field) {
            $rules[$field] = ['nullable', 'string', 'max:255'];
        }

        return $rules;
    }

    public function messages(): array
    {
        return ['amount.regex' => 'Indica un monto positivo, sin separadores de miles y con hasta dos decimales.',
            'rendered_amount.regex' => 'Indica un monto sin separadores de miles y con hasta dos decimales.',
            'amount.gt' => 'El monto debe ser mayor que cero.', 'reference.unique' => 'Esta referencia ya existe.'];
    }
}
