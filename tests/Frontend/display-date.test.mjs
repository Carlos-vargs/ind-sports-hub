import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    formatDate,
    formatDateTime,
    formatInstantDate,
} from '../../resources/js/lib/display-date.ts';

test('civil dates and institutional hours do not follow the browser timezone', () => {
    const original = process.env.TZ;
    try {
        let displayedTime;
        for (const zone of ['UTC', 'America/Managua', 'America/Los_Angeles', 'Asia/Tokyo']) {
            process.env.TZ = zone;
            assert.equal(formatDate('2000-02-29'), '29/02/2000');
            assert.equal(formatDate(null, 'Sin registrar'), 'Sin registrar');
            assert.equal(formatInstantDate('2026-11-03T02:00:00.000000Z'), '02/11/2026');
            assert.equal(formatInstantDate('2026-11-03T06:00:00Z'), '03/11/2026');
            const time = formatDateTime('2026-11-03T02:00:00Z');
            assert.match(time, /8:00:00/);
            if (displayedTime) assert.equal(time, displayedTime);
            displayedTime = time;
        }
    } finally {
        if (original === undefined) delete process.env.TZ;
        else process.env.TZ = original;
    }
});
