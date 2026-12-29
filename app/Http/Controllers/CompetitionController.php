<?php

namespace App\Http\Controllers;

use App\Http\Requests\CompetitionRequest;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\NationalTeam;
use App\Models\SportsCategory;
use App\Models\SportsModality;
use App\Models\User;
use App\Services\CompetitionRecords;
use App\Services\SportsDocuments;
use App\Support\CalendarPeriod;
use App\Support\FeatureAvailability;
use App\Support\FederationAccess;
use App\Support\InstitutionalDate;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CompetitionController extends Controller
{
    public function index(Request $request): Response
    {
        $currentYear = InstitutionalDate::today()->year;
        $period = CalendarPeriod::fromRequest($request);
        $canAccessAll = $request->user()->can('federations.access-all');
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', 'string', Rule::in(array_keys(Competition::STATUSES))],
            ...($canAccessAll ? ['federation_id' => ['nullable', 'integer', 'exists:federations,id']] : []),
        ]);
        $appliedFilters = ['q' => trim($filters['q'] ?? ''), 'status' => $filters['status'] ?? null, ...$period, 'federation_id' => isset($filters['federation_id']) ? (int) $filters['federation_id'] : null];
        $pagination = [...$appliedFilters, ...$request->only(['page', 'pending_page'])];
        $baseQuery = FederationAccess::constrain(Competition::query(), $request->user())
            ->titleContains($appliedFilters['q'])
            ->when($appliedFilters['status'], fn ($q, $status) => $q->where('status', $status))
            ->when($filters['federation_id'] ?? null, fn ($q, $id) => $q->where('federation_id', $id));
        $query = (clone $baseQuery)->with(['federation:id,name,acronym', 'categories'])
            ->inDateRange($period['from'], $period['to']);
        $comparisonPeriod = array_map(fn ($date) => Carbon::parse($date)->subYearNoOverflow()->toDateString(), $period);
        $activityCounts = $this->activityCounts($query);
        $activityComparison = [...$comparisonPeriod, 'counts' => $this->activityCounts(
            (clone $baseQuery)->inDateRange($comparisonPeriod['from'], $comparisonPeriod['to'])
        )];

        return Inertia::render('Competitions/Index', [
            'activityCounts' => $activityCounts,
            'activityComparison' => $activityComparison,
            'competitions' => (clone $query)->whereNotNull('scheduled_on')->orderBy('scheduled_on')->orderBy('id')->paginate(20)->appends($pagination)->through(fn ($c) => [...$this->visibleCompetition($c), 'federation' => $c->federation]),
            'pending' => (clone $query)->whereNull('scheduled_on')->orderBy('title')->paginate(20, ['*'], 'pending_page')->appends($pagination)->through(fn ($c) => [...$this->visibleCompetition($c), 'federation' => $c->federation]),
            'currentYear' => $currentYear,
            'filters' => $appliedFilters,
            'federations' => FederationAccess::constrain(Federation::query(), request()->user(), 'id')->orderBy('name')->get(['id', 'name', 'acronym']),
            'types' => Competition::TYPES,
            'statuses' => Competition::STATUSES,
            'kinds' => Competition::KINDS,
            'canViewExpenses' => $request->user()->can('competition-expenses.view'),
            'canCreate' => $request->user()->can('competitions.create'),
            'exportAvailability' => FeatureAvailability::state('calendar-exports'),
        ]);
    }

    private function activityCounts(Builder $query): array
    {
        $counts = array_replace(array_fill_keys(array_keys(Competition::STATUSES), 0),
            (clone $query)->toBase()->select('status')->selectRaw('COUNT(*) AS aggregate')->groupBy('status')
                ->pluck('aggregate', 'status')->map(fn ($count) => (int) $count)->all());

        return [...$counts, 'total' => array_sum($counts)];
    }

    public function create(): Response
    {
        return Inertia::render('Competitions/Form', $this->formProps());
    }

    public function store(CompetitionRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $competition = DB::transaction(function () use ($data, $request) {
            $competition = Competition::create([...Arr::except($data, ['category_ids']), 'recorded_by' => $request->user()->id]);
            $competition->categories()->sync($data['category_ids'] ?? []);
            app(CompetitionRecords::class)->audit($competition, $request->user()->id, 'activity-created', null, $competition->toArray());

            return $competition;
        });

        return to_route('competitions.show', $competition)->with('status', 'competition-created');
    }

    public function show(Request $request, Competition $competition): Response
    {
        $competition->load('federation:id,name,acronym');
        $canUpdate = $request->user()->can('competitions.update');
        $canViewDocuments = $canUpdate || $request->user()->can('competitions.documents.view');
        $tab = $request->query('tab', 'general');
        $tabs = ['general', 'participants', 'results'];
        if ($request->user()->can('competition-expenses.view')) {
            $tabs[] = 'expenses';
        }
        if ($canViewDocuments) {
            $tabs[] = 'documents';
        }
        if (! in_array($tab, $tabs, true)) {
            $tab = 'general';
        }

        return Inertia::render('Competitions/Show', [
            'activeTab' => $tab,
            'competition' => [...$this->visibleCompetition($competition), 'federation' => $competition->federation->only(['id', 'name', 'acronym'])],
            'types' => Competition::TYPES,
            'documents' => $canViewDocuments ? app(SportsDocuments::class)->payload($competition->load('documents')) : [],
            ...$this->domainProps($request, $competition),
            'canUpdate' => $canUpdate,
            'canViewDocuments' => $canViewDocuments,
        ]);
    }

    public function edit(Competition $competition): Response
    {
        return Inertia::render('Competitions/Form', [
            ...$this->formProps(),
            'competition' => $this->visibleCompetition($competition),
        ]);
    }

    public function update(CompetitionRequest $request, Competition $competition): RedirectResponse
    {
        $data = $request->validated();
        DB::transaction(function () use ($data, $request, $competition) {
            $before = [...$competition->withoutRelations()->toArray(), 'category_ids' => $competition->categories()->pluck('sports_categories.id')->all()];
            $competition->update([...Arr::except($data, ['category_ids']), 'recorded_by' => $request->user()->id]);

            if (array_key_exists('category_ids', $data)) {
                $competition->categories()->sync($data['category_ids']);
            }
            app(CompetitionRecords::class)->audit($competition, $request->user()->id, 'activity-updated', $before, [...$competition->withoutRelations()->toArray(), 'category_ids' => $competition->categories()->pluck('sports_categories.id')->all()], $competition->change_reason);

            return $competition;
        });

        return to_route('competitions.show', $competition)->with('status', 'competition-updated');
    }

    private function visibleCompetition(Competition $competition): array
    {
        $data = [...$competition->withoutRelations()->toArray(), 'types' => $competition->typeCodes(), 'categories' => $competition->categories->map(fn ($category) => $category->only(['id', 'name', 'discipline', 'branch', 'sex', 'min_age', 'max_age']))->values()];

        return request()->user()->can('competition-expenses.view') ? $data : Arr::except($data, ['executed_amount', 'referee_payment']);
    }

    private function domainProps(Request $request, Competition $competition): array
    {
        $canManage = $request->user()->can('competitions.update');
        $canViewDocuments = $canManage || $request->user()->can('competitions.documents.view');
        $canViewExpenses = $request->user()->can('competition-expenses.view');

        return [
            'statuses' => Competition::STATUSES, 'kinds' => Competition::KINDS,
            'participantCounts' => $competition->participants()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status'),
            'trialCount' => $competition->trials()->count(),
            'bulkSummary' => $request->session()->get('bulkSummary'),
            'bulkRequestKey' => (string) Str::uuid(),
            'categories' => SportsCategory::options($competition->federation),
            'modalities' => $canManage ? SportsModality::where('federation_id', $competition->federation_id)->get(['id', 'name', 'is_active']) : [],
            'teams' => $canManage ? NationalTeam::where('federation_id', $competition->federation_id)->get(['id', 'name', 'kind']) : [],
            'linkedUsers' => $canManage ? User::query()->where(function ($query) use ($competition) {
                $query->whereHas('federations', fn ($federations) => $federations->whereKey($competition->federation_id))
                    ->orWhereHas('permissions', fn ($permissions) => $permissions->where('name', 'federations.access-all'))
                    ->orWhereHas('roles.permissions', fn ($permissions) => $permissions->where('name', 'federations.access-all'));
            })->orderBy('name')->get(['id', 'name']) : [],
            'expenses' => $canViewExpenses ? $competition->expenses()->with('allocation:id,reference')->orderBy('id')->limit(12)->get() : [],
            'expenseSummary' => $canViewExpenses ? $request->session()->get('expenseSummary') : null,
            'expenseTotals' => $canViewExpenses ? app(CompetitionRecords::class)->expenseTotals($competition) : [],
            'canViewExpenses' => $canViewExpenses, 'canManageExpenses' => $request->user()->can('competition-expenses.manage'),
            'changes' => $competition->changes()->with('recorder:id,name')->latest('id')->get()->filter(fn ($change) => ($canViewExpenses || (! str_starts_with($change->action, 'expense') && ! str_starts_with($change->action, 'budget-request'))) && ($canViewDocuments || $change->action !== 'document-uploaded'))->map(function ($change) use ($canViewExpenses) {
                return [...$change->only('id', 'action', 'recorded_by', 'reason', 'created_at'),
                    'author' => $change->recorder?->name,
                    'before' => $canViewExpenses ? $change->before : Arr::except($change->before ?? [], ['executed_amount', 'referee_payment']),
                    'after' => $canViewExpenses ? $change->after : Arr::except($change->after, ['executed_amount', 'referee_payment'])];
            })->values(),
        ];
    }

    private function formProps(): array
    {
        return [
            'federations' => FederationAccess::constrain(Federation::query(), request()->user(), 'id')->orderBy('name')->get(['id', 'name', 'acronym']),
            'categoryOptions' => FederationAccess::constrain(SportsCategory::query()->with('base:id,name,discipline,is_active'), request()->user())->orderBy('name')->get(['id', 'federation_id', 'name', 'discipline', 'branch', 'sex', 'min_age', 'max_age', 'base_id', 'type_label', 'is_active']),
            'types' => Competition::TYPES,
            'statuses' => Competition::STATUSES, 'kinds' => Competition::KINDS,
        ];
    }
}
