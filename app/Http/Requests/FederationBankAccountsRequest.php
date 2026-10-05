<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class FederationBankAccountsRequest extends FormRequest
{
    public function authorize(): bool
    {
        $federation = $this->route('federation');

        return $this->user()->can('federations.update') && ($this->user()->can('budget.view-all') || $this->user()->federations()->whereKey($federation->id)->exists());
    }

    protected function prepareForValidation(): void
    {
        if (! is_array($this->input('accounts'))) {
            return;
        }
        $this->merge(['accounts' => array_map(function ($row) {
            if (! is_array($row)) {
                return $row;
            }
            foreach (['account_number', 'holder', 'label'] as $field) {
                if (is_string($row[$field] ?? null)) {
                    $row[$field] = trim($row[$field]);
                }
            }

            return $row;
        }, is_array($this->input('accounts')) ? $this->input('accounts') : [])]);
    }

    public function rules(): array
    {
        $federation = $this->route('federation');

        return [
            'bank_codes' => ['present', 'array', 'max:'.count(config('banks'))],
            'bank_codes.*' => ['required', 'string', 'distinct', Rule::in(array_keys(config('banks')))],
            'accounts' => ['present', 'array', 'max:100'],
            'accounts.*' => ['required', 'array:id,bank_code,account_number,holder,label,currency,is_active'],
            'accounts.*.id' => ['nullable', 'integer', 'distinct', Rule::exists('federation_bank_accounts', 'id')->where('federation_id', $federation->id)],
            'accounts.*.bank_code' => ['required', 'string', Rule::in(array_keys(config('banks'))), Rule::in(is_array($this->input('bank_codes')) ? $this->input('bank_codes') : [])],
            'accounts.*.account_number' => ['required', 'string', 'max:50', 'regex:/^[A-Za-z0-9-]+$/'],
            'accounts.*.holder' => ['required', 'string', 'max:255'],
            'accounts.*.label' => ['nullable', 'string', 'max:100'],
            'accounts.*.currency' => ['required', 'in:NIO,USD'],
            'accounts.*.is_active' => ['required', 'boolean'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            if ($validator->errors()->isNotEmpty()) {
                return;
            }
            if (! is_array($this->input('accounts'))) {
                return;
            }
            $seen = [];
            foreach ($this->input('accounts', []) as $index => $row) {
                if (! is_array($row)) {
                    continue;
                }
                $key = ($row['bank_code'] ?? '').'|'.($row['account_number'] ?? '');
                if (isset($seen[$key])) {
                    $validator->errors()->add("accounts.$index.account_number", 'Esta cuenta está repetida para el mismo banco.');
                }
                $seen[$key] = true;
                if (is_string($row['bank_code'] ?? null) && is_string($row['account_number'] ?? null)) {
                    $duplicate = $this->route('federation')->bankAccounts()->where('bank_code', $row['bank_code'])->where('account_number', $row['account_number'])->when($row['id'] ?? null, fn ($q, $id) => $q->where('id', '!=', $id))->exists();
                    if ($duplicate && filled($row['id'] ?? null)) {
                        $validator->errors()->add("accounts.$index.account_number", 'Ya existe otra cuenta con este número en el banco seleccionado.');
                    }
                }
            }
        });
    }
}
