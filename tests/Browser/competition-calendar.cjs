const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const seed = require('./competition-calendar.fixture.json');
const origin = process.env.IND_TEST_ORIGIN || 'http://localhost:3001';
const output =
    process.env.IND_SCREENSHOT_DIR ||
    path.join(os.tmpdir(), 'ind-competition-calendar');
fs.mkdirSync(output, { recursive: true });

function responsePage(params, errors = {}) {
    const props = structuredClone(seed);
    props.filters = {
        from: params.get('from'),
        to: params.get('to'),
        q: params.get('q') || '',
        federation_id: params.has('federation_id')
            ? Number(params.get('federation_id'))
            : null,
    };
    props.errors = errors;
    const link = (name, value) => {
        const query = new URLSearchParams(params);
        query.set(name, String(value));
        return '/competitions?' + query;
    };
    const page = Number(params.get('page') || 1);
    const pending = Number(params.get('pending_page') || 1);
    Object.assign(props.competitions, {
        current_page: page,
        prev_page_url: page === 2 ? link('page', 1) : null,
        next_page_url: page === 1 ? link('page', 2) : null,
    });
    Object.assign(props.pending, {
        prev_page_url: pending === 2 ? link('pending_page', 1) : null,
        next_page_url: pending === 1 ? link('pending_page', 2) : null,
    });
    return {
        component: 'Competitions/Index',
        props,
        url: '/competitions?' + params,
        version: null,
        clearHistory: false,
        encryptHistory: false,
    };
}

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
        headless: true,
    });
    try {
        for (const scenario of [
            {
                name: 'desktop-light',
                viewport: { width: 1280, height: 900 },
                colorScheme: 'light',
            },
            {
                name: 'mobile-dark',
                viewport: { width: 390, height: 844 },
                colorScheme: 'dark',
            },
        ]) {
            const context = await browser.newContext(scenario);
            const page = await context.newPage();
            page.setDefaultTimeout(10000);
            const runtimeErrors = [];
            const requests = [];
            let applied = new URLSearchParams({
                from: '2026-01-01',
                to: '2026-12-31',
            });
            page.on('pageerror', (error) => runtimeErrors.push(error.message));
            await page.route('**/competitions?**', async (route) => {
                if (!route.request().headers()['x-inertia'])
                    return route.continue();
                const params = new URL(route.request().url()).searchParams;
                requests.push(params);
                const errors = !params.get('to')
                    ? {
                          to: 'Selecciona la fecha hasta la que deseas consultar.',
                      }
                    : {};
                if (!errors.to) applied = params;
                await route.fulfill({
                    status: 200,
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Inertia': 'true',
                    },
                    body: JSON.stringify(responsePage(applied, errors)),
                });
            });
            await page.goto(
                origin + '/tests/Browser/competition-calendar.html',
            );
            await page
                .getByRole('heading', {
                    name: 'Calendario y competencias',
                    level: 2,
                })
                .waitFor();
            assert.equal(
                await page.getByLabel('Año', { exact: true }).count(),
                0,
            );
            assert.equal(
                await page.getByLabel('Mes', { exact: true }).count(),
                0,
            );
            const trigger = page.getByRole('button', {
                name: 'Período',
                exact: true,
            });
            assert.match(
                await trigger.textContent(),
                /1 de enero de 2026.*31 de diciembre de 2026/,
            );
            await trigger.click();
            const popup = page
                .locator('[data-radix-popper-content-wrapper]')
                .filter({
                    has: page.getByRole('grid'),
                });
            assert.equal(
                await popup
                    .getByRole('group', { name: 'Extremo del período' })
                    .count(),
                0,
            );
            await popup.getByRole('combobox').first().click();
            await page
                .getByRole('option', { name: 'dic', exact: true })
                .click();
            await popup.locator('[data-day="2026-12-28"] button').click();
            await popup.getByRole('combobox').nth(1).click();
            const years = await page.getByRole('option').allTextContents();
            assert.equal(years[0], '2016');
            assert.equal(years.at(-1), '2028');
            await page
                .getByRole('option', { name: '2027', exact: true })
                .click();
            await popup.getByRole('combobox').first().click();
            await page
                .getByRole('option', { name: 'ene', exact: true })
                .click();
            await popup.locator('[data-day="2027-01-03"] button').click();
            assert.match(
                await trigger.textContent(),
                /28 de diciembre de 2026.*3 de enero de 2027/,
            );
            // Exports follow the applied filters while the range is only a draft.
            let excel = new URL(
                await page
                    .getByRole('link', { name: 'Descargar Excel' })
                    .getAttribute('href'),
                origin,
            );
            assert.equal(excel.searchParams.get('from'), '2026-01-01');
            await page
                .getByLabel('Nombre de la competencia', { exact: true })
                .fill('Copa');
            await page
                .getByRole('combobox', { name: 'Federación', exact: true })
                .click();
            await page
                .getByRole('option', { name: 'FFF', exact: true })
                .click();
            await page
                .getByRole('checkbox', { name: 'Participantes', exact: true })
                .check();
            await page
                .getByRole('button', {
                    name: 'Consultar calendario',
                    exact: true,
                })
                .click();
            await page
                .getByRole('status')
                .filter({ hasText: '28/12/2026 – 03/01/2027' })
                .waitFor();
            assert.deepEqual(Object.fromEntries(requests.at(-1)), {
                from: '2026-12-28',
                to: '2027-01-03',
                q: 'Copa',
                federation_id: '1',
            });
            for (const format of ['Excel', 'PDF']) {
                const href = new URL(
                    await page
                        .getByRole('link', { name: 'Descargar ' + format })
                        .getAttribute('href'),
                    origin,
                );
                assert.equal(href.searchParams.get('from'), '2026-12-28');
                assert.equal(href.searchParams.get('to'), '2027-01-03');
                assert.equal(href.searchParams.get('q'), 'Copa');
                assert.equal(
                    href.searchParams.get('include[]'),
                    'participants',
                );
            }
            await page
                .getByRole('navigation', { name: 'Paginación de competencias' })
                .getByRole('link', { name: 'Siguiente', exact: true })
                .click();
            await page.getByText('Página 2 de 2', { exact: true }).waitFor();
            assert.equal(
                await page
                    .getByRole('checkbox', {
                        name: 'Participantes',
                        exact: true,
                    })
                    .isChecked(),
                true,
            );
            await page
                .getByRole('link', {
                    name: 'Siguientes pendientes',
                    exact: true,
                })
                .click();
            await page
                .getByRole('link', {
                    name: 'Anteriores pendientes',
                    exact: true,
                })
                .waitFor();
            assert.equal(requests.at(-1).get('page'), '2');
            assert.equal(requests.at(-1).get('pending_page'), '2');
            assert.equal(requests.at(-1).get('from'), '2026-12-28');
            assert.equal(
                await page
                    .getByRole('checkbox', {
                        name: 'Participantes',
                        exact: true,
                    })
                    .isChecked(),
                true,
            );
            assert.equal(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
                true,
            );
            await page.screenshot({
                path: path.join(output, scenario.name + '.png'),
                fullPage: true,
            });
            await trigger.click();
            await popup.locator('[data-day="2026-12-28"] button').click();
            await popup
                .getByRole('button', { name: 'Listo', exact: true })
                .click();
            await page
                .getByRole('button', {
                    name: 'Consultar calendario',
                    exact: true,
                })
                .click();
            await page
                .getByText(
                    'Selecciona la fecha hasta la que deseas consultar.',
                    { exact: true },
                )
                .waitFor();
            assert.equal(await trigger.getAttribute('aria-invalid'), 'true');
            assert.match(
                await trigger.textContent(),
                /28 de diciembre de 2026.*Sin registrar/,
            );
            await trigger.click();
            await page.keyboard.press('Escape');
            assert.equal(
                await trigger.evaluate(
                    (element) => element === document.activeElement,
                ),
                true,
            );
            await trigger.click();
            await popup
                .getByRole('button', { name: 'Limpiar período', exact: true })
                .click();
            assert.match(await trigger.textContent(), /Seleccionar período/);
            await popup.locator('[data-day="2026-12-28"] button').click();
            await popup.locator('[data-day="2026-12-28"] button').click();
            assert.match(
                await trigger.textContent(),
                /28 de diciembre de 2026.*28 de diciembre de 2026/,
            );
            assert.equal(await popup.count(), 0);
            assert.deepEqual(runtimeErrors, []);
            console.log(
                'PASS ' +
                    scenario.name +
                    ': real Inertia page, range, query, exports, pagination, errors, keyboard',
            );
            await context.close();
        }
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
