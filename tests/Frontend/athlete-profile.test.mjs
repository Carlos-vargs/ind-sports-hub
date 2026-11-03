import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(
    new URL('../../resources/js/lib/athlete-profile.ts', import.meta.url),
    'utf8',
);
const compiled = ts.transpileModule(source, {
    compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
    },
}).outputText;
const { annualMedals, annualStatusCounts, groupByYear } = await import(
    `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);

test('annual medals sum known counts without filling missing years or unknown values', () => {
    const history = [
        { year: 2026, gold_medals: 0, silver_medals: null, bronze_medals: 2 },
        {
            year: 2024,
            gold_medals: null,
            silver_medals: null,
            bronze_medals: null,
        },
        { year: 2026, gold_medals: 3, silver_medals: null, bronze_medals: 0 },
    ];
    assert.deepEqual(annualMedals(history), [
        {
            year: 2024,
            gold_medals: null,
            silver_medals: null,
            bronze_medals: null,
            incomplete: true,
        },
        {
            year: 2026,
            gold_medals: 3,
            silver_medals: null,
            bronze_medals: 2,
            incomplete: true,
        },
    ]);
    assert.deepEqual(
        annualMedals([
            { year: 2025, gold_medals: 0, silver_medals: 0, bronze_medals: 0 },
        ]),
        [
            {
                year: 2025,
                gold_medals: 0,
                silver_medals: 0,
                bronze_medals: 0,
                incomplete: false,
            },
        ],
    );
    assert.deepEqual(annualMedals([]), []);
    assert.equal(history[0].year, 2026);
});

test('timeline preserves same-year records across federations and counts records rather than years', () => {
    const seasons = [
        { year: 2024, federation_id: 1, status: 'active' },
        { year: 2026, federation_id: 1, status: null },
        { year: 2024, federation_id: 2, status: 'inactive' },
    ];
    assert.deepEqual(groupByYear(seasons), [
        [2026, [seasons[1]]],
        [2024, [seasons[0], seasons[2]]],
    ]);
    assert.deepEqual(
        annualStatusCounts(seasons).map((s) => s.value),
        [1, 1, 1],
    );
    assert.deepEqual(
        annualStatusCounts([]).map((s) => s.value),
        [0, 0, 0],
    );
});
