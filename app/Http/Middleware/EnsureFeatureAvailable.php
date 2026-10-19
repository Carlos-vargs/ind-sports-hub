<?php

namespace App\Http\Middleware;

use App\Support\FeatureAvailability;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureFeatureAvailable
{
    public function handle(Request $request, Closure $next, string ...$features): Response
    {
        // Exporting financial annexes requires its own permission, even during downtime.
        if ($request->routeIs('federations.calendar.*') && in_array('expenses', (array) $request->input('include', []), true)) {
            abort_unless($request->user()->can('competition-expenses.view'), 403);
        }
        foreach ($features as $feature) {
            FeatureAvailability::ensureAvailable($feature);
        }

        return $next($request);
    }
}
