<?php

namespace App\Http\Controllers;

use App\Models\Competition;
use App\Models\CompetitionBudgetRequest;
use App\Services\CompetitionRecords;
use App\Services\EventBudgetRequests;
use App\Services\EventExpenseFunding;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CompetitionExpenseController extends Controller
{
    public function index(Request $request, Competition $competition, EventExpenseFunding $funding)
    {
        abort_unless($request->user()->can('competition-expenses.view') || $request->user()->can('competition-expenses.manage'), 403);
        $request->validate(['page' => ['nullable', 'integer', 'min:1']]);

        return response()->json([
            'expenses' => $competition->expenses()->with('allocation:id,reference,period_year,period_month')->orderBy('id')->paginate(12),
            'allocations' => $funding->options($competition),
            'totals' => app(CompetitionRecords::class)->expenseTotals($competition),
            'fundingTotals' => $funding->eventTotals($competition),
            'summary' => $request->session()->get('expenseSummary'),
            'budgetRequests' => CompetitionBudgetRequest::where('competition_id', $competition->id)->with('allocation:id,reference,status')->latest('id')->limit(10)->get(['id', 'competition_id', 'amount', 'currency', 'status', 'budget_allocation_id', 'created_at']),
            'budgetRequestKey' => (string) Str::uuid(),
            'requestable' => app(EventBudgetRequests::class)->eligible($competition)->groupBy('currency')->map(fn ($rows, $currency) => [
                'currency' => $currency, 'count' => $rows->count(),
                'amount' => EventExpenseFunding::money($rows->sum(fn ($e) => EventExpenseFunding::cents($e->amount))),
            ])->values(),
        ]);
    }

    public function batch(Request $request, Competition $competition, EventExpenseFunding $funding)
    {
        abort_unless($request->user()->can('competition-expenses.manage'), 403);
        $data = $request->validate(['request_key' => ['required', 'uuid'], 'rows' => ['required', 'array', 'min:1', 'max:100'],
            'rows.*.id' => ['nullable', 'integer'], 'rows.*.lock_version' => ['required_with:rows.*.id', 'integer', 'min:0']]);
        $summary = $funding->run($competition, $request->user()->id, $data['request_key'], $request->input('rows'));

        return back()->with('status', 'expense-batch-saved')->with('expenseSummary', $summary);
    }
}
