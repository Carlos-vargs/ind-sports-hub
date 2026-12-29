<?php

namespace App\Http\Controllers;

use App\Http\Requests\FederationBankAccountsRequest;
use App\Models\Federation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class FederationBankAccountsController extends Controller
{
    private function authorizeManagement(Request $request, Federation $federation): void
    {
        abort_unless($request->user()->can('federations.update') && ($request->user()->can('budget.view-all') || $request->user()->federations()->whereKey($federation->id)->exists()), 403);
    }

    public function edit(Request $request, Federation $federation)
    {
        $this->authorizeManagement($request, $federation);

        return Inertia::render('Federations/BankAccounts', [
            'federation' => $federation->only(['id', 'name', 'acronym', 'bank_codes']),
            'banks' => config('banks'),
            'accounts' => $federation->bankAccounts()->whereIn('bank_code', $federation->bank_codes ?? [])->orderBy('id')->get(['id', 'bank_code', 'account_number', 'holder', 'label', 'currency', 'is_active']),
        ]);
    }

    public function update(FederationBankAccountsRequest $request, Federation $federation)
    {
        $this->authorizeManagement($request, $federation);
        DB::transaction(function () use ($request, $federation) {
            $locked = Federation::whereKey($federation->id)->lockForUpdate()->firstOrFail();
            $data = $request->validated();
            $locked->update(['bank_codes' => $data['bank_codes']]);
            $retained = [];
            foreach ($data['accounts'] as $row) {
                $id = $row['id'] ?? null;
                unset($row['id']);
                // Keep a stable row when an archived account is entered again.
                $account = $id ? $locked->bankAccounts()->findOrFail($id) : $locked->bankAccounts()->firstOrNew(['bank_code' => $row['bank_code'], 'account_number' => $row['account_number']]);
                $account->fill([...$row, 'updated_by' => $request->user()->id])->save();
                $retained[] = $account->id;
            }
            $locked->bankAccounts()->whereNotIn('id', $retained)->update(['is_active' => false, 'updated_by' => $request->user()->id]);
        });

        return back()->with('status', 'bank-accounts-saved');
    }
}
