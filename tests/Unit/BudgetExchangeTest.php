<?php

use App\Support\BudgetExchange;

test('budget exchange converts exact cents using the fixed rate and half up rounding', function (int $amount, string $from, string $to, int $expected) {
    expect(BudgetExchange::convert($amount, $from, $to))->toBe($expected);
})->with([
    [10000, 'USD', 'NIO', 366243],
    [366243, 'NIO', 'USD', 10000],
    [15000, 'NIO', 'USD', 410],
    [1, 'USD', 'NIO', 37],
    [3, 'NIO', 'USD', 0],
    [30, 'NIO', 'USD', 1],
    [12345, 'NIO', 'NIO', 12345],
    [99999999999999, 'USD', 'NIO', 3662429999999963],
]);

test('budget exchange rejects unsupported currencies and invalid rates', function () {
    expect(fn () => BudgetExchange::convert(100, 'EUR', 'NIO'))->toThrow(InvalidArgumentException::class);
    expect(fn () => BudgetExchange::convert(100, 'USD', 'NIO', '0.0000'))->toThrow(InvalidArgumentException::class);
});
