<?php

namespace App\Http\Middleware;

use App\Models\Federation;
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
            'auth' => [
                'user' => $request->user(),
                'permissions' => [
                    'viewFederations' => $request->user()?->can('federations.view') ?? false,
                    'viewAthletes' => $request->user()?->can('athletes.view') ?? false,
                    'viewCompetitions' => $request->user()?->can('competitions.view') ?? false,
                    'viewUsers' => $request->user()?->can('users.view') ?? false,
                    'createUsers' => $request->user()?->can('users.create') ?? false,
                    'updateUsers' => $request->user()?->can('users.update') ?? false,
                    'manageRoles' => $request->user()?->can('roles.manage') ?? false,
                ],
            ],
            'navigation' => [
                'federations' => $request->user()?->can('federations.view')
                    ? Federation::query()
                        ->orderBy('name')
                        ->get(['id', 'name', 'acronym'])
                    : [],
            ],
        ];
    }
}
