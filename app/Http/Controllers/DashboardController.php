<?php

namespace App\Http\Controllers;

use App\Models\Athlete;
use App\Models\Federation;
use App\Models\FederationActivity;
use App\Models\User;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $activeAthletes = Athlete::query()->where('status', 'active');

        return Inertia::render('Dashboard', [
            'summary' => [
                'federations' => Federation::query()->count(),
                'activeAthletes' => (clone $activeAthletes)->count(),
                'users' => User::query()->count(),
                'monthlyActivities' => FederationActivity::query()
                    ->whereBetween('occurred_at', [now()->startOfMonth(), now()->endOfMonth()])
                    ->count(),
            ],
            'disciplineDistribution' => (clone $activeAthletes)
                ->selectRaw('discipline, count(*) as total')
                ->groupBy('discipline')
                ->orderByDesc('total')
                ->limit(6)
                ->get()
                ->map(fn (Athlete $athlete): array => [
                    'name' => $athlete->discipline,
                    'value' => (int) $athlete->getAttribute('total'),
                ]),
            'recentAthletes' => Athlete::query()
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
                    'registeredAt' => $athlete->created_at->toDateString(),
                ]),
            'recentActivities' => FederationActivity::query()
                ->with('federation:id,name,acronym')
                ->latest('occurred_at')
                ->limit(4)
                ->get()
                ->map(fn (FederationActivity $activity): array => [
                    'id' => $activity->id,
                    'title' => $activity->title,
                    'federation' => $activity->federation->acronym,
                    'occurredAt' => $activity->occurred_at->toDateString(),
                ]),
            'demo' => [
                'athleteTrend' => collect([42, 48, 51, 57, 63, 71, 76, 82, 91, 96, 103, 108])
                    ->values()
                    ->map(fn (int $value, int $index): array => [
                        'label' => Carbon::now()->subMonths(11 - $index)->locale('es')->translatedFormat('M'),
                        'value' => $value,
                    ]),
                'weeklyActivity' => [18, 24, 20, 31, 28, 36, 29],
                'upcomingEvents' => 24,
                'regionalCoverage' => 72,
                'completedProfiles' => 83,
                'federationsReporting' => 5,
            ],
        ]);
    }
}
