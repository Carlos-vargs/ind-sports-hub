// Production assets with synthetic Inertia responses; no application records are changed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const shared = require('./competition-calendar.fixture.json');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-federation-directory';
const federations = [true, false, null].map((is_olympic, i) => ({
    id: i + 1,
    name: ['Federación ficticia de atletismo', 'Federación ficticia de ajedrez', 'Federación ficticia sin clasificación'][i],
    acronym: ['FFA', 'FFAJ', 'FFSC'][i],
    description: 'Organización deportiva ficticia para comprobar la presentación del catálogo.',
    headquarters: 'Managua',
    logo_url: null,
    is_olympic,
}));
function responsePage(url) {
    const u = new URL(url);
    const filters = { q: u.searchParams.get('q') || '', classification: u.searchParams.get('classification') || null };
    const list = u.searchParams.has('empty') ? [] : federations.filter((f) =>
        [f.name, f.acronym, f.description, f.headquarters].some((text) => text.toLowerCase().includes(filters.q.toLowerCase())) &&
        (!filters.classification || (filters.classification === 'unclassified' ? f.is_olympic === null : f.is_olympic === (filters.classification === 'olympic'))));
    return { component: 'Federations/Index', props: {
        ...shared, errors: {}, filters, federations: list,
        canCreateFederation: !u.searchParams.has('readonly'),
        federationCounts: { total: list.length, olympic: list.filter((f) => f.is_olympic === true).length, non_olympic: list.filter((f) => f.is_olympic === false).length, unclassified: list.filter((f) => f.is_olympic === null).length },
    }, url: u.pathname + u.search, version: null, clearHistory: false, encryptHistory: false };
}
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, headless: true, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext();
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        const html = await (await context.request.get(origin)).text();
        assert(html.includes('data-page='));
        await page.route(origin + '/build/**', async (route) => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/logo-ind.png', async (route) => route.fulfill({ response: await route.fetch() }));
        let release = null;
        let waiting = null;
        await page.route(origin + '/federations**', async (route) => {
            const data = responsePage(route.request().url());
            if (route.request().headers()['x-inertia']) {
                if (waiting) { const pending = waiting; waiting = null; await pending; }
                return route.fulfill({ contentType: 'application/json', headers: { 'X-Inertia': 'true' }, body: JSON.stringify(data) });
            }
            return route.fulfill({ contentType: 'text/html', body: html.replace(/data-page="[^"]*"/, 'data-page="' + JSON.stringify(data).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"') });
        });
        const listing = page.getByRole('region', { name: 'Catálogo de federaciones', exact: true });
        const summary = page.getByRole('region', { name: 'Resumen de federaciones', exact: true });
        const apply = page.getByRole('button', { name: 'Aplicar filtros', exact: true });
        for (const width of [375, 768, 1440]) {
            for (const theme of ['light', 'dark']) {
                await page.setViewportSize({ width, height: 1000 });
                await page.emulateMedia({ colorScheme: theme });
                await page.goto(origin + '/federations');
                await apply.waitFor();
                await page.evaluate((value) => { localStorage.setItem('ind-sports-hub-theme', value); }, theme);
                await page.reload();
                await apply.waitFor();
                assert.equal(await listing.locator('a').count(), 3);
                assert.equal(await listing.locator('a').first().getAttribute('href'), '/federations/1');
                assert.equal(await page.getByRole('link', { name: 'Nueva federación', exact: true }).getAttribute('href'), '/federations/create');
                const columns = await summary.locator('.bg-border').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
                assert.equal(columns, width === 1440 ? 4 : 2);
                for (const [label, value] of [['Total de federaciones', 3], ['Olímpicas', 1], ['No olímpicas', 1], ['Sin clasificar', 1]]) {
                    assert.match(await summary.getByRole('group', { name: label, exact: true }).innerText(), new RegExp(`\\n${value}\\n`));
                }
                for (const label of ['Olímpica', 'No olímpica', 'Sin clasificar']) assert.equal(await listing.getByText(label, { exact: true }).count(), 1);
                assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow at ${width} ${theme}`);
                assert.equal(await page.locator('html').evaluate((el) => el.classList.contains('dark')), theme === 'dark');
                await page.screenshot({ path: path.join(output, `federations-${width}-${theme}.png`), fullPage: true });
            }
        }
        await page.getByLabel('Buscar federación', { exact: true }).fill('ficticia');
        const classification = page.getByRole('combobox', { name: 'Clasificación', exact: true });
        await classification.focus();
        await page.keyboard.press('Enter');
        await page.getByRole('option', { name: 'No olímpicas', exact: true }).waitFor();
        await page.getByRole('option', { name: 'No olímpicas', exact: true }).focus();
        await page.keyboard.press('Enter');
        assert.match(await classification.innerText(), /No olímpicas/);
        waiting = new Promise((resolve) => { release = resolve; });
        await apply.click();
        await page.getByRole('button', { name: 'Consultando…', exact: true }).waitFor();
        assert.equal(await summary.getAttribute('aria-busy'), 'true');
        assert.equal(await page.getByLabel('Buscar federación', { exact: true }).isDisabled(), true);
        release();
        await page.waitForURL(/classification=non_olympic/);
        await apply.waitFor();
        assert.equal(await listing.locator('a').count(), 1);
        assert.match(await summary.getByRole('group', { name: 'Total de federaciones', exact: true }).innerText(), /\n1\n/);
        await page.reload();
        await apply.waitFor();
        assert.equal(await page.getByLabel('Buscar federación', { exact: true }).inputValue(), 'ficticia');
        assert.match(await classification.innerText(), /No olímpicas/);
        await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
        await page.waitForURL(origin + '/federations');
        await apply.waitFor();
        assert.equal(await page.getByLabel('Buscar federación', { exact: true }).inputValue(), '');
        assert.match(await classification.innerText(), /Todas las clasificaciones/);
        assert.equal(await listing.locator('a').count(), 3);
        await page.getByLabel('Buscar federación', { exact: true }).fill('Inexistente');
        await page.getByLabel('Buscar federación', { exact: true }).press('Enter');
        await page.getByText('No encontramos federaciones', { exact: true }).waitFor();
        await page.goto(origin + '/federations?empty=1&readonly=1');
        await page.getByText('No hay federaciones registradas', { exact: true }).waitFor();
        assert.equal(await page.getByRole('link', { name: 'Nueva federación', exact: true }).count(), 0);
        assert.deepEqual(errors, []);
        console.log('PASS: 375/768/1440 light/dark, counts, badges, keyboard filters, loading, URL reload, reset, empty states, permissions; ' + output);
    } finally {
        await browser.close();
    }
})().catch((error) => { console.error(error); process.exitCode = 1; });
