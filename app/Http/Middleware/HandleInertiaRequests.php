<?php

namespace App\Http\Middleware;

use App\Models\Federation;
use App\Notifications\BudgetAssigned;
use App\Notifications\EventBudgetRequested;
use App\Support\DateLimits;
use App\Support\FederationAccess;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'dateLimits' => DateLimits::shared(),
            'auth' => [
                'user' => $request->user(),
                'permissions' => [
                    'viewBudget' => ($request->user()?->can('budget.view') || $request->user()?->can('budget.view-all')) ?? false,
                    'viewReports' => $request->user()?->can('federations.view') ?? false,
                    'accessAllFederations' => $request->user()?->can('federations.access-all') ?? false,
                    'viewFederations' => $request->user()?->can('federations.view') ?? false,
                    'viewAthletes' => $request->user()?->can('athletes.view') ?? false,
                    'viewCompetitions' => $request->user()?->can('competitions.view') ?? false,
                    'viewUsers' => $request->user()?->can('users.view') ?? false,
                    'createUsers' => $request->user()?->can('users.create') ?? false,
                    'blockUsers' => $request->user()?->can('users.block') ?? false,
                    'updateUsers' => $request->user()?->can('users.update') ?? false,
                    'manageRoles' => $request->user()?->can('roles.manage') ?? false,
                ],
            ],
            'budgetUnreadCount' => fn () => $request->user()?->unreadNotifications()->whereIn('type', [BudgetAssigned::class, EventBudgetRequested::class])->count() ?? 0,
            'navigation' => [
                'federations' => $request->user()?->can('federations.view')
                    ? FederationAccess::constrain(Federation::query(), $request->user(), 'id')
                        ->orderBy('name')
                        ->get(['id', 'name', 'acronym'])
                    : [],
            ],
        ];
    }
}
