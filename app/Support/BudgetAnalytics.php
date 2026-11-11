<?php

namespace App\Support;

use App\Services\EventExpenseFunding;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

final class BudgetAnalytics
{
    public static function build(Builder $query, string $from, string $to, bool $requests = false): array
    {
        $statuses = $requests ? ['pending', 'approved', 'rejected'] : ['pending', 'accepted', 'cancelled'];
        $months = [];
        for ($month = CarbonImmutable::parse($from)->startOfMonth(); $month->format('Y-m') <= substr($to, 0, 7); $month = $month->addMonth()) {
            $months[$month->format('Y-m')] = array_fill_keys($statuses, 0);
        }
        $sets = [];
        foreach (['real', 'simulated'] as $mode) {
            foreach (['NIO', 'USD'] as $currency) {
                $sets[$mode][$currency] = ['monthly' => $months, 'states' => array_fill_keys($statuses, ['count' => 0, 'amount' => 0]), 'federations' => []];
            }
        }
        $rows = (clone $query)->select($requests
            ? ['id', 'competition_id', 'created_at', 'currency', 'amount', 'status']
            : ['id', 'federation_id', 'issued_on', 'currency', 'amount', 'status', 'is_simulated'])
            ->with($requests ? ['competition:id,federation_id,is_simulated', 'competition.federation:id,name,acronym'] : ['federation:id,name,acronym']);
        foreach ($rows->lazy(500) as $row) {
            $federation = $requests ? $row->competition->federation : $row->federation;
            $simulated = $requests ? $row->competition->is_simulated : $row->is_simulated;
            $date = $requests ? $row->created_at->copy()->setTimezone(InstitutionalDate::TIMEZONE)->format('Y-m') : $row->issued_on->format('Y-m');
            $set = &$sets[$simulated ? 'simulated' : 'real'][$row->currency];
            $cents = EventExpenseFunding::cents($row->amount);
            $set['monthly'][$date][$row->status] += $cents;
            $set['states'][$row->status]['count']++;
            $set['states'][$row->status]['amount'] += $cents;
            $set['federations'][$federation->id] ??= ['id' => $federation->id, 'name' => $federation->name, 'label' => $federation->acronym, 'amount' => 0];
            $set['federations'][$federation->id]['amount'] += $cents;
            unset($set);
        }
        foreach ($sets as &$currencies) {
            foreach ($currencies as &$set) {
                $set['monthly'] = collect($set['monthly'])->map(fn ($values, $month) => ['month' => $month, ...array_map(EventExpenseFunding::money(...), $values)])->values()->all();
                $set['states'] = collect($set['states'])->map(fn ($value, $status) => ['status' => $status, 'count' => $value['count'], 'amount' => EventExpenseFunding::money($value['amount'])])->values()->all();
                $ranked = collect($set['federations'])->sort(fn ($a, $b) => ($b['amount'] <=> $a['amount']) ?: strcmp($a['name'], $b['name']));
                $top = $ranked->take(6)->values();
                if ($ranked->count() > 6) {
                    $top->push(['id' => 'other', 'name' => 'Otras', 'label' => 'Otras', 'amount' => $ranked->slice(6)->sum('amount')]);
                }
                $set['federations'] = $top->map(fn ($row) => [...$row, 'amount' => EventExpenseFunding::money($row['amount'])])->all();
            }
        }

        return ['from' => $from, 'to' => $to, 'statuses' => $statuses, 'sets' => $sets];
    }
}
