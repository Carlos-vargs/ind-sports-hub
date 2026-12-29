<?php

namespace App\Support;

use App\Exceptions\FeatureUnavailable;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class StatusResponse
{
    public static function render(Response $response, Throwable $exception, Request $request): Response
    {
        $status = $response->getStatusCode();
        if (($request->expectsJson() && ! $request->header('X-Inertia')) || $request->is('api/*')) {
            return $response;
        }
        if (! in_array($status, [403, 404, 503], true)) {
            return $response;
        }
        // Global maintenance must not depend on the session, database or Inertia assets.
        if ($status === 503 && ! $exception instanceof FeatureUnavailable) {
            if ($request->header('X-Inertia')) {
                $target = $request->isMethodSafe() ? $request->fullUrl() : url('/');
                $referer = $request->headers->get('Referer');
                if (! $request->isMethodSafe() && is_string($referer) && str_starts_with($referer, $request->getSchemeAndHttpHost().'/')) {
                    $target = $referer;
                }

                return Inertia::location($target);
            }

            return response()->view('errors.503', [], 503, ['Retry-After' => $response->headers->get('Retry-After', '60')]);
        }
        $variant = $exception instanceof FeatureUnavailable
            ? $exception->availability['state']
            : ($status === 404 ? 'not-found' : 'forbidden');
        $shared = app(HandleInertiaRequests::class)->share($request);
        // Error responses must also replace partial Inertia reloads completely.
        $request->headers->remove('X-Inertia-Partial-Component');
        $request->headers->remove('X-Inertia-Partial-Data');
        $request->headers->remove('X-Inertia-Partial-Except');

        return Inertia::render('Status/Show', [
            ...$shared,
            'variant' => $variant,
            'description' => $exception instanceof FeatureUnavailable ? $exception->getMessage() : null,
            'status' => $status,
        ])->toResponse($request)->setStatusCode($status)->withHeaders(
            $status === 503 ? ['Retry-After' => '60', 'Cache-Control' => 'no-store'] : ['Cache-Control' => 'no-store'],
        );
    }
}
