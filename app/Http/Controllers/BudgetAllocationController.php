<?php

namespace App\Http\Controllers;

use App\Http\Requests\BudgetAllocationRequest;
use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\CompetitionBudgetRequest;
use App\Models\CompetitionExpense;
use App\Models\Federation;
use App\Notifications\BudgetAssigned;
use App\Services\CompetitionRecords;
use App\Services\EventExpenseFunding;
use App\Services\ReportBranding;
use App\Support\BudgetAnalytics;
use App\Support\BudgetExchange;
use App\Support\BudgetListing;
use App\Support\InstitutionalDate;
use Dompdf\Dompdf;
use Dompdf\Options;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Inertia\Inertia;

class BudgetAllocationController extends Controller
{
    public function index(Request $request)
    {
        abort_unless($request->user()->can('budget.view') || $request->user()->can('budget.view-all'), 403);
        $statuses = ['pending', 'accepted', 'cancelled'];
        $filters = BudgetListing::filters($request, $statuses);
        $name = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_strtolower($filters['q'])).'%';
        $query = BudgetAllocation::query()->visibleTo($request->user())
            ->when($filters['q'] !== '', fn ($q) => $q->where(fn ($q) => $q
                ->whereRaw("LOWER(concept) LIKE ? ESCAPE '!'", [$name])
                ->orWhereRaw("LOWER(reference) LIKE ? ESCAPE '!'", [$name])))
            ->when($filters['federation_id'], fn ($q, $id) => $q->where('federation_id', $id))
            ->whereBetween('issued_on', [$filters['from'], $filters['to']]);

        return Inertia::render('Budget/Index', [
            'summary' => BudgetListing::summary($query, $statuses),
            'analytics' => BudgetAnalytics::build($query, $filters['from'], $filters['to']),
            'federations' => BudgetListing::federations($request),
            'defaultPeriod' => ['from' => InstitutionalDate::today()->startOfYear()->toDateString(), 'to' => InstitutionalDate::today()->endOfYear()->toDateString()],
            'allocations' => (clone $query)->with('federation:id,name,acronym,logo_path')
                ->when($filters['status'], fn ($q, $status) => $q->where('status', $status))
                ->latest('id')->paginate(20)->appends($filters),
            'pendingRequestsCount' => CompetitionBudgetRequest::visibleTo($request->user())->where('status', 'pending')->count(),
            'canCreate' => $request->user()->can('budget.create') && $request->user()->can('budget.view-all'),
            'filters' => $filters,
        ]);
    }

    public function create(Request $request)
    {
        abort_unless($request->user()->can('budget.create') && $request->user()->can('budget.view-all'), 403);

        $selected = $request->validate(['federation_id' => ['nullable', 'integer', 'exists:federations,id'], 'funding_request_id' => ['nullable', 'integer', 'exists:competition_budget_requests,id']]);
        $fundingRequest = isset($selected['funding_request_id']) ? CompetitionBudgetRequest::with('competition')->findOrFail($selected['funding_request_id']) : null;
        if ($fundingRequest && $fundingRequest->status !== 'pending') {
            throw ValidationException::withMessages(['funding_request_id' => 'La solicitud ya fue revisada.']);
        }
        $federations = Federation::with(['bankAccounts' => fn ($query) => $query->where('is_active', true)->whereIn('currency', ['NIO', 'USD'])->orderBy('id')])
            ->orderBy('name')->get(['id', 'name', 'acronym', 'bank_codes']);

        return Inertia::render('Budget/Create', [
            'banks' => config('banks'),
            'federations' => $federations->map(fn (Federation $federation) => [
                ...$federation->only(['id', 'name', 'acronym']),
                'bank_accounts' => $federation->bankAccounts->whereIn('bank_code', $federation->bank_codes ?? [])->values()
                    ->map(fn ($account) => $account->only(['id', 'bank_code', 'account_number', 'holder', 'label', 'currency'])),
            ]),
            'selectedFederationId' => $fundingRequest?->competition->federation_id ?? (isset($selected['federation_id']) ? (int) $selected['federation_id'] : null),
            'fundingRequest' => $fundingRequest ? [...$fundingRequest->only('id', 'amount', 'currency'), 'title' => $fundingRequest->competition->title, 'concept' => 'Presupuesto para '.$fundingRequest->competition->title, 'exchange_rate' => BudgetExchange::RATE, 'equivalents' => collect(['NIO', 'USD'])->mapWithKeys(fn ($currency) => [$currency => EventExpenseFunding::money(BudgetExchange::convert(EventExpenseFunding::cents($fundingRequest->amount), $fundingRequest->currency, $currency))])->all()] : null,
            'today' => InstitutionalDate::today()->toDateString(), 'year' => InstitutionalDate::today()->year, 'month' => InstitutionalDate::today()->month,
        ]);
    }

    public function store(BudgetAllocationRequest $request)
    {
        $allocation = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $federation = Federation::whereKey($data['federation_id'])->lockForUpdate()->firstOrFail();
            $source = null;
            if ($id = $data['funding_request_id'] ?? null) {
                $source = CompetitionBudgetRequest::findOrFail($id);
                Competition::whereKey($source->competition_id)->lockForUpdate()->firstOrFail();
                $source = CompetitionBudgetRequest::whereKey($id)->lockForUpdate()->firstOrFail();
                if ($source->status !== 'pending' || $source->competition->federation_id !== $federation->id) {
                    throw ValidationException::withMessages(['funding_request_id' => 'La solicitud cambió o la federación no corresponde al detalle solicitado.']);
                }
                $data['is_simulated'] = $source->competition->is_simulated;
            }
            unset($data['funding_request_id']);
            $account = $federation->bankAccounts()->whereKey($data['bank_account_id'])->where('is_active', true)->whereIn('currency', ['NIO', 'USD'])->lockForUpdate()->first();
            if (! $account || ! in_array($account->bank_code, $federation->bank_codes ?? [], true)) {
                throw ValidationException::withMessages(['bank_account_id' => 'Selecciona una cuenta bancaria activa de la federación receptora.']);
            }
            if ($source) {
                $converted = BudgetExchange::convert(EventExpenseFunding::cents($source->amount), $source->currency, $account->currency);
                if ($converted < 1 || $converted > 99999999999999 || EventExpenseFunding::cents($data['amount']) !== $converted) {
                    throw ValidationException::withMessages(['amount' => 'El monto debe coincidir con la equivalencia solicitada en la moneda de la cuenta, con dos decimales y dentro del límite permitido.']);
                }
                $data['amount'] = EventExpenseFunding::money($converted);
                $data['exchange_rate'] = $source->currency !== $account->currency ? BudgetExchange::RATE : null;
            }
            $data['currency'] = $account->currency;
            $data['bank_name'] = config('banks.'.$account->bank_code);
            $data['destination_account'] = $account->account_number;
            $data['account_holder'] = $account->holder;
            $allocation = BudgetAllocation::create([...$data, 'reference' => $data['reference'] ?? 'IND-'.Str::upper((string) Str::ulid()), 'created_by' => $request->user()->id]);
            $allocation->events()->create(['user_id' => $request->user()->id, 'to_status' => 'pending', 'observations' => $allocation->observations]);
            if ($source) {
                $source->update(['status' => 'approved', 'budget_allocation_id' => $allocation->id, 'reviewed_by' => $request->user()->id, 'reviewed_at' => now()]);
                app(CompetitionRecords::class)->audit($source->competition, $request->user()->id, 'budget-request-approved', null, ['budget_request_id' => $source->id, 'budget_allocation_id' => $allocation->id], 'Solicitud aprobada y asignación emitida');
            }
            // Internal requests are delivered to assigned recipients, never emailed.
            foreach ($allocation->federation->users()->get() as $recipient) {
                if ($recipient->can('budget.view') || $recipient->can('budget.accept')) {
                    $recipient->notify(new BudgetAssigned($allocation));
                }
            }

            return $allocation;
        });

        return to_route('budget.show', $allocation)->with('status', 'budget-created');
    }

    public function show(Request $request, BudgetAllocation $allocation)
    {
        Gate::authorize('view', $allocation);
        $request->user()->unreadNotifications()->where('type', BudgetAssigned::class)->get()
            ->filter(fn ($notification) => ($notification->data['allocation_id'] ?? null) === $allocation->id)
            ->each->markAsRead();

        $canViewExpenses = $request->user()->can('competition-expenses.view');
        $tab = $request->query('tab', 'document');
        if (! in_array($tab, ['document', 'history', 'breakdown'], true) || ($tab === 'breakdown' && ! $canViewExpenses)) {
            $tab = 'document';
        }
        $request->validate(['expenses_page' => ['nullable', 'integer', 'min:1'], 'movements_page' => ['nullable', 'integer', 'min:1']]);

        return Inertia::render('Budget/Show', [
            'activeTab' => $tab,
            'fundingRequestId' => CompetitionBudgetRequest::where('budget_allocation_id', $allocation->id)->value('id'),
            'allocation' => $allocation->load(['federation:id,name,acronym,logo_path', 'creator:id,name', 'recipient:id,name', 'events.user:id,name']),
            'expenseFunding' => [...app(EventExpenseFunding::class)->balance($allocation),
                'movements' => $canViewExpenses ? $allocation->movements()->with(['expense.competition:id,title', 'recorder:id,name'])->latest('id')->paginate(12, ['*'], 'movements_page')->appends([...$request->query(), 'tab' => $tab]) : null,
                'expenses' => $canViewExpenses ? CompetitionExpense::where('budget_allocation_id', $allocation->id)->with('competition:id,title')->latest('id')->paginate(12, ['*'], 'expenses_page')->appends([...$request->query(), 'tab' => $tab]) : null],
            'canAccept' => Gate::allows('accept', $allocation) && $allocation->status === 'pending',
            'canCancel' => Gate::allows('cancel', $allocation) && $allocation->status !== 'cancelled',
        ]);
    }

    public function pdf(BudgetAllocation $allocation)
    {
        $document = $this->document($allocation, true);
        $options = new Options;
        $options->set('isRemoteEnabled', false);
        $options->set('isPhpEnabled', false);
        $options->set('isJavascriptEnabled', false);
        $options->set('defaultFont', 'DejaVu Sans');
        $options->set('defaultMediaType', 'print');
        $pdf = new Dompdf($options);
        $pdf->loadHtml($document->render(), 'UTF-8');
        $pdf->setPaper('A4');
        $pdf->render();

        return response($pdf->output(), 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="asignacion-'.Str::slug($allocation->reference).'.pdf"',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function printDocument(BudgetAllocation $allocation)
    {
        return response($this->document($allocation, false)->render())
            ->header('Cache-Control', 'private, no-store');
    }

    private function document(BudgetAllocation $allocation, bool $pdf): View
    {
        Gate::authorize('view', $allocation);
        $allocation->load(['federation:id,name,acronym,logo_path', 'creator:id,name', 'recipient:id,name', 'events.user:id,name']);

        return view('budget.document', [
            'allocation' => $allocation,
            'pdf' => $pdf,
            'expenseFunding' => app(EventExpenseFunding::class)->balance($allocation),
            'brandImages' => app(ReportBranding::class)->images($allocation->federation),
            'months' => [1 => 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'],
            'statuses' => ['pending' => 'Pendiente', 'accepted' => 'Aceptado', 'cancelled' => 'Cancelado'],
        ]);
    }

    public function accept(Request $request, BudgetAllocation $allocation)
    {
        Gate::authorize('accept', $allocation);
        $this->transition($request, $allocation, 'accepted');

        return back()->with('status', 'budget-accepted');
    }

    public function cancel(Request $request, BudgetAllocation $allocation)
    {
        Gate::authorize('cancel', $allocation);
        $request->validate(['observations' => ['required', 'string', 'max:5000']]);
        $this->transition($request, $allocation, 'cancelled');

        return back()->with('status', 'budget-cancelled');
    }

    private function transition(Request $request, BudgetAllocation $allocation, string $target): void
    {
        $observations = $request->validate(['observations' => ['nullable', 'string', 'max:5000']])['observations'] ?? null;
        DB::transaction(function () use ($request, $allocation, $target, $observations) {
            $source = CompetitionBudgetRequest::where('budget_allocation_id', $allocation->id)->first();
            if ($source) {
                Competition::whereKey($source->competition_id)->lockForUpdate()->firstOrFail();
            }
            $record = BudgetAllocation::whereKey($allocation->id)->lockForUpdate()->firstOrFail();
            Gate::authorize($target === 'accepted' ? 'accept' : 'cancel', $record);
            if ($record->status === 'cancelled' || ($target === 'accepted' && $record->status !== 'pending')) {
                throw ValidationException::withMessages(['state' => 'El movimiento ya cambió de estado. Recarga para revisar su situación actual.']);
            }
            if ($target === 'cancelled' && EventExpenseFunding::cents(app(EventExpenseFunding::class)->balance($record)['consumed']) > 0) {
                throw ValidationException::withMessages(['state' => 'La asignación tiene gastos vinculados. Reasigna o anula sus cargos antes de cancelarla.']);
            }
            $from = $record->status;
            $record->update(['status' => $target, ...($target === 'accepted' ? ['accepted_by' => $request->user()->id, 'accepted_at' => now()] : [])]);
            $record->events()->create(['user_id' => $request->user()->id, 'from_status' => $from, 'to_status' => $target, 'observations' => $observations]);
            if ($source) {
                $query = CompetitionExpense::where('competition_id', $source->competition_id)->whereIn('id', array_column($source->expenses, 'id'))->where('kind', 'planned')->whereNull('voided_at');
                if ($target === 'accepted') {
                    $query->whereNull('budget_allocation_id')->when(! $record->exchange_rate, fn ($q) => $q->where('currency', $record->currency))->update(['budget_allocation_id' => $record->id, 'lock_version' => DB::raw('lock_version + 1')]);
                } else {
                    $query->where('budget_allocation_id', $record->id)->update(['budget_allocation_id' => null, 'lock_version' => DB::raw('lock_version + 1')]);
                }
                app(CompetitionRecords::class)->audit($source->competition, $request->user()->id, 'budget-request-allocation-'.$target, null, ['budget_request_id' => $source->id, 'budget_allocation_id' => $record->id], 'Estado de financiación de la actividad actualizado');
            }
        });
    }
}
