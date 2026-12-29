<?php

namespace App\Http\Controllers;

use App\Models\Competition;
use App\Models\CompetitionBudgetRequest;
use App\Notifications\EventBudgetRequested;
use App\Services\CompetitionRecords;
use App\Services\EventBudgetRequests;
use App\Support\BudgetAnalytics;
use App\Support\BudgetListing;
use App\Support\FederationAccess;
use App\Support\InstitutionalDate;
use App\Support\MoneyRules;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class CompetitionBudgetRequestController extends Controller
{
    private function canView(Request $request): void
    {
        abort_unless($request->user()->can('budget.view-all') || $request->user()->can('budget.view') || $request->user()->can('competition-expenses.view') || $request->user()->can('competition-expenses.manage'), 403);
    }

    public function index(Request $request)
    {
        $this->canView($request);

        $statuses = ['pending', 'approved', 'rejected'];
        $filters = BudgetListing::filters($request, $statuses);
        $query = CompetitionBudgetRequest::visibleTo($request->user())
            ->whereHas('competition', fn ($q) => $q
                ->titleContains($filters['q'])
                ->when($filters['federation_id'], fn ($q, $id) => $q->where('federation_id', $id)))
            ->where('created_at', '>=', InstitutionalDate::startUtc($filters['from']))
            ->where('created_at', '<', InstitutionalDate::startUtc($filters['to'])->addDay());

        return Inertia::render('Budget/Requests/Index', [
            'summary' => BudgetListing::summary($query, $statuses),
            'analytics' => BudgetAnalytics::build($query, $filters['from'], $filters['to'], true),
            'federations' => BudgetListing::federations($request),
            'defaultPeriod' => ['from' => InstitutionalDate::today()->startOfYear()->toDateString(), 'to' => InstitutionalDate::today()->endOfYear()->toDateString()],
            'filters' => $filters,
            'requests' => (clone $query)->with(['competition:id,title,federation_id', 'competition.federation:id,name', 'requester:id,name'])
                ->when($filters['status'], fn ($q, $status) => $q->where('status', $status))
                ->latest('id')->paginate(20)->appends($filters),
            'canViewAllocations' => $request->user()->can('budget.view') || $request->user()->can('budget.view-all'),
        ]);
    }

    public function store(Request $request, Competition $competition, EventBudgetRequests $requests)
    {
        abort_unless($request->user()->can('competition-expenses.manage'), 403);
        $data = $request->validate(['request_key' => ['required', 'uuid'], 'currency' => ['required', 'in:NIO,USD'], 'notes' => ['nullable', 'string', 'max:5000'], 'expected_amount' => MoneyRules::amount(true)]);
        $requests->submit($competition, $request->user(), $data);

        return back()->with('status', 'budget-requested');
    }

    public function show(Request $request, CompetitionBudgetRequest $budgetRequest)
    {
        $this->canView($request);
        abort_unless(CompetitionBudgetRequest::visibleTo($request->user())->whereKey($budgetRequest->id)->exists(), 403);
        $request->user()->unreadNotifications()->where('type', EventBudgetRequested::class)->get()
            ->filter(fn ($notification) => ($notification->data['budget_request_id'] ?? null) === $budgetRequest->id)->each->markAsRead();

        return Inertia::render('Budget/Requests/Show', [
            'budgetRequest' => $budgetRequest->load(['competition:id,title,federation_id', 'competition.federation:id,name', 'requester:id,name', 'reviewer:id,name', 'allocation:id,reference,status']),
            'canReview' => $budgetRequest->status === 'pending' && $request->user()->can('budget.create') && $request->user()->can('budget.view-all'),
            'canViewAllocation' => $request->user()->can('budget.view') || $request->user()->can('budget.view-all'),
            'canViewActivity' => $request->user()->can('competitions.view') && FederationAccess::allows($request->user(), $budgetRequest->competition->federation_id),
        ]);
    }

    public function reject(Request $request, CompetitionBudgetRequest $budgetRequest)
    {
        abort_unless($request->user()->can('budget.create') && $request->user()->can('budget.view-all'), 403);
        $data = $request->validate(['review_notes' => ['required', 'string', 'max:5000']]);
        DB::transaction(function () use ($request, $budgetRequest, $data) {
            Competition::whereKey($budgetRequest->competition_id)->lockForUpdate()->firstOrFail();
            $record = CompetitionBudgetRequest::whereKey($budgetRequest->id)->lockForUpdate()->firstOrFail();
            if ($record->status !== 'pending') {
                throw ValidationException::withMessages(['review_notes' => 'La solicitud ya fue revisada. Recarga la página.']);
            }
            $record->update(['status' => 'rejected', 'reviewed_by' => $request->user()->id, 'reviewed_at' => now(), ...$data]);
            app(CompetitionRecords::class)->audit($record->competition, $request->user()->id, 'budget-request-rejected', null, ['budget_request_id' => $record->id, ...$data], 'Solicitud de presupuesto rechazada');
        });

        return back()->with('status', 'budget-request-rejected');
    }
}
