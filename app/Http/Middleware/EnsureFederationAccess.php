<?php

namespace App\Http\Middleware;

use App\Models\Competition;
use App\Models\Federation;
use App\Support\FederationAccess;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureFederationAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (! $user) {
            return $next($request);
        }

        $federation = $request->route('federation');
        if ($federation instanceof Federation) {
            // These flows already have their own explicit institutional scope and policy.
            $specialScope = match (true) {
                $request->routeIs('federations.annual-report', 'federations.annual-report.*') => 'reports.view-all',
                $request->routeIs('federations.history.*') => 'sports-history.import-all',
                $request->routeIs('federations.bank-accounts.*') => 'budget.view-all',
                default => 'federations.access-all',
            };
            abort_unless($user->can($specialScope) || FederationAccess::allows($user, $federation->id), 403);
        }

        $competition = $request->route('competition');
        if ($competition instanceof Competition) {
            abort_unless(FederationAccess::allows($user, $competition->federation_id), 403);
        }
        if ($request->routeIs('competitions.store', 'competitions.update') && $request->integer('federation_id') > 0) {
            abort_unless(FederationAccess::allows($user, $request->integer('federation_id')), 403);
        }

        return $next($request);
    }
}
