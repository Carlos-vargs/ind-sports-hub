<?php

namespace App\Support;

use App\Models\Federation;
use App\Services\EventExpenseFunding;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

final class BudgetListing
{
    public static function filters(Request $request, array $statuses): array
    {
        $period = CalendarPeriod::fromRequest($request);
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in($statuses)],
            'federation_id' => ['nullable', 'integer', Rule::exists('federations', 'id')->when(
                ! $request->user()->can('budget.view-all'),
                fn ($rule) => $rule->whereIn('id', $request->user()->federations()->pluck('federations.id')->all()),
            )],
        ]);

        return [...$period, 'q' => trim($filters['q'] ?? ''), 'status' => $filters['status'] ?? null,
            'federation_id' => isset($filters['federation_id']) ? (int) $filters['federation_id'] : null];
    }

    public static function federations(Request $request)
    {
        return Federation::query()
            ->when(! $request->user()->can('budget.view-all'), fn ($q) => $q->whereIn('id', $request->user()->federations()->select('federations.id')))
            ->orderBy('name')->get(['id', 'name', 'acronym']);
    }

    public static function summary(Builder $query, array $statuses): array
    {
        $totals = array_fill_keys(['total', ...$statuses], ['count' => 0, 'NIO' => 0, 'USD' => 0]);
        // Sum decimal strings as integer cents, including on SQLite test databases.
        foreach ((clone $query)->select(['status', 'currency', 'amount'])->cursor() as $row) {
            foreach (['total', $row->status] as $key) {
                $totals[$key]['count']++;
                $totals[$key][$row->currency] += EventExpenseFunding::cents($row->amount);
            }
        }
        foreach ($totals as &$total) {
            foreach (['NIO', 'USD'] as $currency) {
                $total[$currency] = EventExpenseFunding::money($total[$currency]);
            }
        }

        return $totals;
    }
}
