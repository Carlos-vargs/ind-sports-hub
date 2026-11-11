// Exercise production Inertia pages with synthetic responses; no application writes.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const shared = require('./competition-calendar.fixture.json');
const analytics = require('./financial-analytics.cjs');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-budget-listings';
const period = { from: '2026-01-01', to: '2026-12-31' };
const federations = [
    { id: 1, name: 'Federación ficticia de atletismo', acronym: 'FFA' },
    { id: 2, name: 'Federación ficticia de natación', acronym: 'FFN' },
];
const statuses = {
    allocations: ['pending', 'accepted', 'cancelled'],
    requests: ['pending', 'approved', 'rejected'],
};
function kindTitle(endpoint) { return endpoint === '/budget' ? 'Análisis de asignaciones' : 'Análisis de solicitudes'; }
function responsePage(url) {
    const u = new URL(url);
    const kind = u.pathname === '/budget' ? 'allocations' : 'requests';
    const filters = { ...period, q: u.searchParams.get('q') || '', federation_id: u.searchParams.get('federation_id') || null, status: u.searchParams.get('status') || null };
    const rows = Array.from({ length: 6 }, (_, i) => ({
        id: i + 1,
        concept: 'Transporte y alojamiento para participación deportiva ficticia',
        reference: `IND-DEMO-${i + 1}`,
        federation: federations[0],
        competition: { title: 'Actividad deportiva ficticia con nombre extenso para revisar el diseño', federation: federations[0] },
        amount: '123456.78', currency: i % 2 ? 'USD' : 'NIO',
        status: statuses[kind][i % 3],
        issued_on: '2026-06-30', created_at: '2026-06-30T23:59:59Z',
        period_month: 6, period_year: 2026, is_simulated: i === 0,
    })).filter((r) => !filters.status || r.status === filters.status);
    const summary = Object.fromEntries(['total', ...statuses[kind]].map((s) => [s, { count: s === 'total' ? 6 : 2, NIO: '123456.78', USD: '0.00' }]));
    return { component: kind === 'allocations' ? 'Budget/Index' : 'Budget/Requests/Index',
        props: { ...shared, analytics: analytics(kind === 'requests', filters.q === 'sin resultados'), filters, defaultPeriod: period, summary, federations: u.searchParams.has('single') ? federations.slice(0, 1) : federations,
            [kind]: { data: filters.q === 'sin resultados' ? [] : rows, total: 26, current_page: Number(u.searchParams.get('page') || 1), last_page: 2, prev_page_url: null,
                next_page_url: u.pathname + '?' + new URLSearchParams({ ...filters, page: 2 }) },
            canCreate: true, canViewAllocations: true, pendingRequestsCount: 2 },
        url: u.pathname + u.search, version: null, clearHistory: false, encryptHistory: false };
}
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, headless: true, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext();
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => { errors.push(error.message); console.error('Browser:', error.message); });
        page.on('requestfailed', (r) => console.error('Request failed:', r.url(), r.failure()?.errorText));
        page.setDefaultTimeout(10000);
        const html = await (await context.request.get(origin)).text();
        assert(html.includes('data-page='));
        await page.route(origin + '/build/**', async (route) => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/logo-ind.png', async (route) => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/budget**', async (route) => {
            assert.equal(route.request().method(), 'GET');
            const payload = responsePage(route.request().url());
            if (route.request().headers()['x-inertia']) {
                await new Promise((resolve) => setTimeout(resolve, 150));
                return route.fulfill({ headers: { 'x-inertia': 'true' }, json: payload });
            }
            await route.fulfill({ contentType: 'text/html', body: html.replace(/data-page="[^"]*"/, 'data-page="' + JSON.stringify(payload).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"') });
        });
        for (const endpoint of ['/budget', '/budget/requests']) {
            for (const width of [375, 768, 1440]) {
                await page.setViewportSize({ width, height: 1000 });
                for (const theme of ['light', 'dark']) {
                    await page.addInitScript((theme) => localStorage.setItem('ind-sports-hub-theme', theme), theme);
                    await page.goto(origin + endpoint);
                    await page.getByRole('button', { name: 'Consultar', exact: true }).waitFor();
                    await page.evaluate((theme) => document.documentElement.classList.toggle('dark', theme === 'dark'), theme);
                    assert.equal(await page.getByRole('region', { name: 'Resumen presupuestario' }).getByRole('group').count(), 4);
                    const dimensions = await page.evaluate(() => ({ width: innerWidth, content: document.documentElement.scrollWidth, columns: getComputedStyle(document.querySelector('main ul.grid') || document.querySelector('ul.grid')).gridTemplateColumns.split(' ').length }));
                    assert(dimensions.content <= dimensions.width, JSON.stringify(dimensions));
                    assert.equal(dimensions.columns, width === 375 ? 1 : width === 768 ? 2 : 3);
                    const charts = page.getByRole('region', { name: kindTitle(endpoint) });
                    assert.equal(await charts.locator('.recharts-surface').count(), 3);
                    await charts.getByText('Consultar montos mensuales', { exact: true }).click();
                    assert.equal(await charts.getByRole('row').count(), 13);
                    await charts.getByLabel('Moneda del gráfico').click();
                    await page.getByRole('option', { name: 'USD · US$' }).click();
                    await charts.getByText('US$ 99.99', { exact: true }).first().waitFor();
                    await charts.getByLabel('Datos del gráfico').focus();
                    await page.keyboard.press('Enter');
                    await page.getByRole('option', { name: 'Simuladas', exact: true }).click();
                    await charts.getByText('US$ 222.22', { exact: true }).first().waitFor();
                    assert.equal(await page.getByRole('region', { name: 'Resumen presupuestario' }).getByRole('group').count(), 4);
                    await charts.getByLabel('Datos del gráfico').click();
                    await page.getByRole('option', { name: 'Reales', exact: true }).click();
                    await charts.getByLabel('Moneda del gráfico').click();
                    await page.getByRole('option', { name: 'NIO · C$' }).click();
                    await charts.getByText('Consultar montos mensuales', { exact: true }).click();
                    await charts.locator('.recharts-surface').first().focus();
                    await page.keyboard.press('ArrowRight');
                    await charts.locator('.recharts-tooltip-wrapper').first().waitFor({ state: 'visible' });
                    await page.screenshot({ path: path.join(output, `${endpoint.replaceAll('/', '-')}-${width}-${theme}.png`), fullPage: true });
                }
            }
            await page.getByLabel(endpoint === '/budget' ? 'Concepto o referencia' : 'Nombre de la actividad').fill('Transporte');
            await page.getByLabel('Estado', { exact: true }).click();
            await page.getByRole('option', { name: 'Pendiente', exact: endpoint === '/budget' }).click();
            await page.getByRole('button', { name: 'Consultar', exact: true }).click();
            await page.waitForURL(/status=pending/);
            await page.getByRole('button', { name: 'Consultar', exact: true }).waitFor();
            assert(new URL(page.url()).searchParams.get('q') === 'Transporte');
            assert.equal(await page.locator('ul.grid > li').count(), 2);
            await page.getByRole(endpoint === '/budget' ? 'link' : 'button', { name: 'Siguiente', exact: true }).click();
            await page.waitForURL(/page=2/);
            assert.equal(new URL(page.url()).searchParams.get('status'), 'pending');
            assert.equal(new URL(page.url()).searchParams.get('q'), 'Transporte');
            await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
            await page.waitForURL((url) => !url.searchParams.get('status') && !url.searchParams.get('q'));
            await page.getByRole('button', { name: 'Consultar', exact: true }).waitFor();
            await page.getByLabel('Estado', { exact: true }).focus();
            await page.keyboard.press('Enter');
            await page.getByRole('option', { name: 'Todos los estados' }).waitFor();
            await page.keyboard.press('Escape');
            await page.getByRole('button', { name: endpoint === '/budget' ? 'Fecha de emisión' : 'Fecha de solicitud', exact: true }).click();
            await page.getByRole('dialog').waitFor();
            await page.keyboard.press('Escape');
            await page.goto(origin + endpoint + '?single=1');
            await page.getByRole('button', { name: 'Consultar', exact: true }).waitFor();
            assert.equal(await page.getByLabel('Federación', { exact: true }).count(), 0);
            await page.getByLabel(endpoint === '/budget' ? 'Concepto o referencia' : 'Nombre de la actividad').fill('sin resultados');
            await page.getByRole('button', { name: 'Consultar', exact: true }).click();
            await page.getByText(endpoint === '/budget' ? 'No hay asignaciones para esta selección.' : 'No hay solicitudes para esta selección.').waitFor();
            assert.equal(await page.getByText('Sin registros para esta selección.', { exact: true }).count(), 3);
            assert.equal(await page.locator('.recharts-surface').count(), 0);
        }
        assert.deepEqual(errors, []);
        console.log('PASS: both listings, 3 viewports, light/dark, filters, clear, keyboard, date picker, empty states, single federation; no browser errors');
        console.log(`Screenshots: ${output}`);
    } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
