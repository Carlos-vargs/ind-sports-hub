<?php

namespace App\Http\Controllers;

use App\Models\Athlete;
use App\Models\BudgetAllocation;
use App\Models\Competition;
use App\Models\Federation;
use App\Models\User;
use App\Support\BudgetAnalytics;
use App\Support\FederationAccess;
use App\Support\InstitutionalDate;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $athletes = FederationAccess::constrain(Athlete::query(), $user)
            ->when(! $user->can('athletes.view'), fn ($query) => $query->whereRaw('1 = 0'));
        $activities = FederationAccess::constrain(Competition::query(), $user)
            ->when(! $user->can('competitions.view'), fn ($query) => $query->whereRaw('1 = 0'));
        $activeAthletes = (clone $athletes)->where('status', 'active');
        $budget = BudgetAllocation::query()->visibleTo($user)
            ->when(! ($user->can('budget.view') || $user->can('budget.view-all')), fn ($query) => $query->whereRaw('1 = 0'));

        $today = InstitutionalDate::today()->toImmutable();
        $yearlyActivities = (clone $activities)->where('calendar_year', $today->year);
        $firstMonth = $today->startOfMonth()->subMonths(11);
        $monthlyRegistrations = (clone $athletes)
            ->where('created_at', '>=', InstitutionalDate::startUtc($firstMonth->toDateString()))
            ->where('created_at', '<', InstitutionalDate::startUtc($today->startOfMonth()->addMonth()->toDateString()))
            ->selectRaw($athletes->getConnection()->getDriverName() === 'pgsql'
                ? "TO_CHAR(created_at AT TIME ZONE 'UTC' AT TIME ZONE 'America/Managua', 'YYYY-MM') AS month, COUNT(*) AS total"
                : "STRFTIME('%Y-%m', created_at, '-6 hours') AS month, COUNT(*) AS total")
            ->groupBy('month')
            ->pluck('total', 'month');
        $disciplines = (clone $activeAthletes)
            ->selectRaw('discipline, count(*) as total')
            ->groupBy('discipline')
            ->orderByDesc('total')
            ->orderBy('discipline')
            ->get()
            ->map(fn (Athlete $athlete): array => [
                'name' => $athlete->discipline,
                'value' => (int) $athlete->getAttribute('total'),
            ]);
        $distribution = $disciplines->take(6)->values();
        if ($disciplines->count() > 6) {
            $distribution->push(['name' => 'Otras', 'value' => $disciplines->slice(6)->sum('value')]);
        }

        return Inertia::render('Dashboard', [
            'access' => [
                'roles' => $user->getRoleNames(),
                'scope' => $user->can('federations.access-all') ? 'Todas las federaciones' : 'Federaciones asignadas',
                'federations' => $user->federations()->pluck('acronym'),
                'canViewAthletes' => $user->can('athletes.view'),
                'canViewFederations' => $user->can('federations.view'),
                'canViewCompetitions' => $user->can('competitions.view'),
                'canViewUsers' => $user->can('users.view'),
                'canViewBudget' => $user->can('budget.view') || $user->can('budget.view-all'),
            ],
            'budgetAnalytics' => ($user->can('budget.view') || $user->can('budget.view-all'))
                ? BudgetAnalytics::build((clone $budget)->whereBetween('issued_on', [$firstMonth->toDateString(), $today->endOfMonth()->toDateString()]), $firstMonth->toDateString(), $today->endOfMonth()->toDateString())
                : null,
            'summary' => [
                'federations' => FederationAccess::constrain(Federation::query(), $user, 'id')->when(! $user->can('federations.view'), fn ($query) => $query->whereRaw('1 = 0'))->count(),
                'activeAthletes' => (clone $activeAthletes)->count(),
                'users' => $user->can('users.view') ? User::query()->count() : null,
                'monthlyActivities' => (clone $activities)
                    ->whereNotNull('scheduled_on')
                    ->inDateRange($today->startOfMonth()->toDateString(), $today->endOfMonth()->toDateString())
                    ->count(),
            ],
            'calendarSummary' => [
                'year' => $today->year,
                'registered' => (clone $yearlyActivities)->count(),
                'completed' => (clone $yearlyActivities)->where('status', 'completed')->count(),
                'undated' => (clone $yearlyActivities)->whereNull('scheduled_on')->count(),
                'upcoming' => (clone $activities)->whereIn('status', ['pending', 'planned'])
                    ->whereBetween('scheduled_on', [$today->toDateString(), $today->addDays(30)->toDateString()])->count(),
            ],
            'athleteRegistrations' => collect(range(0, 11))->map(function (int $index) use ($firstMonth, $monthlyRegistrations): array {
                $month = $firstMonth->addMonths($index);

                return [
                    'label' => $month->locale('es')->translatedFormat('M Y'),
                    'value' => (int) ($monthlyRegistrations[$month->format('Y-m')] ?? 0),
                ];
            }),
            'disciplineDistribution' => $distribution,
            'recentAthletes' => (clone $athletes)
                ->with('federation:id,name,acronym')
                ->latest()
                ->limit(5)
                ->get()
                ->map(fn (Athlete $athlete): array => [
                    'id' => $athlete->id,
                    'name' => "{$athlete->first_name} {$athlete->last_name}",
                    'initials' => mb_strtoupper(mb_substr($athlete->first_name, 0, 1).mb_substr($athlete->last_name, 0, 1)),
                    'discipline' => $athlete->discipline,
                    'category' => $athlete->category,
                    'status' => $athlete->status,
                    'federation' => [
                        'id' => $athlete->federation->id,
                        'name' => $athlete->federation->name,
                        'acronym' => $athlete->federation->acronym,
                    ],
                    'registeredAt' => $athlete->created_at->copy()->setTimezone(InstitutionalDate::TIMEZONE)->toDateString(),
                ]),
            'recentActivities' => (clone $activities)
                ->with('federation:id,name,acronym')
                ->latest()->orderByDesc('id')
                ->limit(4)
                ->get()
                ->map(fn (Competition $activity): array => [
                    'id' => $activity->id,
                    'title' => $activity->title,
                    'federation' => $activity->federation->acronym,
                    'registeredAt' => $activity->created_at->copy()->setTimezone(InstitutionalDate::TIMEZONE)->toDateString(),
                ]),
        ]);
    }
}
