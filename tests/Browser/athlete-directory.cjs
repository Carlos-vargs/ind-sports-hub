// Production assets and synthetic Inertia props; all directory visits are intercepted.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const shared = require('./competition-calendar.fixture.json');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-athlete-directory';
const federations = [
    { id: 1, name: 'Federación ficticia de atletismo', acronym: 'FFA' },
    { id: 2, name: 'Federación ficticia de natación', acronym: 'FFN' },
];
function responsePage(url) {
    const u = new URL(url);
    const filters = { search: u.searchParams.get('search') || '', federation_id: u.searchParams.get('federation_id') || null, status: u.searchParams.get('status') || null, from: u.searchParams.get('from'), to: u.searchParams.get('to') };
    const empty = filters.search === 'sin resultados';
    const data = Array.from({ length: 6 }, (_, i) => ({
        id: i + 1, federation_id: 1, first_name: 'Andrea ficticia', last_name: `Apellido extenso de prueba ${i + 1}`,
        discipline: 'Atletismo', category: i === 2 ? null : 'Categoría juvenil de demostración', federation: federations[0],
        status: i % 2 ? 'inactive' : 'active', score_points: [0, 1, 49, 50, 99, 100][i], is_elite: i === 5 && !u.searchParams.has('nonelite'), score_age_known: i !== 1,
    })).filter((row) => !filters.status || row.status === filters.status);
    const pagination = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    pagination.set('page', '2');
    return { component: 'Athletes/Index', props: { ...shared,
        auth: { ...shared.auth, permissions: { ...shared.auth.permissions, viewAthletes: true } },
        filters, canFilterFederation: !u.searchParams.has('restricted'), federations: u.searchParams.has('single') ? federations.slice(0, 1) : federations,
        athleteCounts: empty ? { total: 0, active: 0, inactive: 0, elite: 0 } : { total: 26, active: 13, inactive: 13, elite: 1 },
        athletes: { data: empty ? [] : data, total: empty ? 0 : filters.status ? 13 : 26, current_page: Number(u.searchParams.get('page') || 1), last_page: 2, prev_page_url: null, next_page_url: '/athletes?' + pagination },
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
        page.on('pageerror', (error) => { errors.push(error.message); console.error(error.message); });
        const html = await (await context.request.get(origin)).text();
        assert(html.includes('data-page='));
        await page.route(origin + '/build/**', async (route) => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/logo-ind.png', async (route) => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/athletes**', async (route) => {
            assert.equal(route.request().method(), 'GET');
            const payload = responsePage(route.request().url());
            if (route.request().headers()['x-inertia']) {
                await new Promise((resolve) => setTimeout(resolve, 100));
                return route.fulfill({ headers: { 'x-inertia': 'true' }, json: payload });
            }
            await route.fulfill({ contentType: 'text/html', body: html.replace(/data-page="[^"]*"/, 'data-page="' + JSON.stringify(payload).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"') });
        });
        const summaryText = async (label) => (await page.getByRole('group', { name: label, exact: true }).innerText()).replace(/\s+/g, ' ').trim();
        for (const width of [375, 768, 1440]) {
            await page.setViewportSize({ width, height: 1000 });
            for (const theme of ['light', 'dark']) {
                await page.addInitScript((theme) => localStorage.setItem('ind-sports-hub-theme', theme), theme);
                await page.goto(origin + '/athletes?from=2026-01-01&to=2026-12-31');
                await page.getByRole('button', { name: 'Consultar atletas', exact: true }).waitFor();
                const summary = page.getByRole('region', { name: 'Resumen de atletas' });
                assert.equal(await summary.getByRole('group').count(), 4);
                assert.equal(await summaryText('Total de atletas'), 'Total de atletas 26 Según los filtros aplicados');
                assert.equal(await summaryText('Activos'), 'Activos 13 50 % del total');
                assert.equal(await summaryText('Inactivos'), 'Inactivos 13 50 % del total');
                assert.equal(await summaryText('Élite'), 'Élite 1 3,8 % del total');
                const cells = await summary.getByRole('group').evaluateAll((groups) => groups.map((group) => ({
                    top: group.getBoundingClientRect().top,
                    height: group.getBoundingClientRect().height,
                    textFits: [...group.querySelectorAll('p,h3')].every((el) => el.scrollWidth <= el.clientWidth + 1),
                    secondarySize: getComputedStyle(group.children[1].querySelector(':scope > div > p')).fontSize,
                })));
                assert(cells.every((cell) => cell.textFits && cell.secondarySize === '12px'), JSON.stringify({ width, theme, cells }));
                for (const cell of cells) assert(cells.filter((other) => Math.abs(other.top - cell.top) < 1).every((other) => Math.abs(other.height - cell.height) < 1));
                if (width === 1440) assert(cells.every((cell) => cell.height === 121));
                const listing = page.getByLabel('Listado de atletas');
                const dimensions = await listing.evaluate((el) => ({ width: innerWidth, content: document.documentElement.scrollWidth, columns: getComputedStyle(el).gridTemplateColumns.split(' ').length }));
                assert(dimensions.content <= dimensions.width, JSON.stringify(dimensions));
                assert.equal(dimensions.columns, width === 375 ? 1 : width === 768 ? 2 : 3);
                assert.equal(await listing.locator('[data-slot="badge"][data-variant="success"]').count(), 3);
                assert.equal(await listing.locator('[data-slot="badge"][data-variant="secondary"]').count(), 3);
                assert.equal(await page.getByLabel('Atleta élite', { exact: true }).count(), 1);
                for (const [points, rank] of [[0, 'Sin rango'], [1, 'Bronce'], [49, 'Bronce'], [50, 'Plata'], [99, 'Plata'], [100, 'Oro']]) {
                    assert.equal(await page.getByRole('button', { name: `Rango por puntaje: ${rank}, ${points} puntos`, exact: true }).count(), 1);
                }
                const positions = await listing.locator('[data-slot="card"]').evaluateAll((cards) => cards.map((card) => {
                    const name = card.querySelector('a').getBoundingClientRect();
                    const state = card.querySelector('[data-slot="badge"]').getBoundingClientRect();
                    const rank = card.querySelector('button').getBoundingClientRect();
                    return { stateOnRight: state.x > name.x && state.y <= name.y + 2, rankOnRight: rank.x > name.x, fits: card.scrollWidth <= card.clientWidth };
                }));
                assert(positions.every((p) => p.stateOnRight && p.rankOnRight && p.fits), JSON.stringify(positions));
                await page.getByText('Falta completar la edad o fecha de nacimiento.', { exact: false }).waitFor({ state: 'attached' });
                const date = await page.locator('#athlete-registration span').evaluate((el) => ({ whiteSpace: getComputedStyle(el).whiteSpace, overflow: getComputedStyle(el).textOverflow, height: el.getBoundingClientRect().height, line: parseFloat(getComputedStyle(el).lineHeight) }));
                assert.equal(date.whiteSpace, 'nowrap'); assert.equal(date.overflow, 'ellipsis'); assert(date.height <= date.line + 1);
                await page.screenshot({ path: path.join(output, `athletes-${width}-${theme}.png`), fullPage: true });
            }
        }
        const rankTrigger = page.getByRole('button', { name: 'Rango por puntaje: Oro, 100 puntos', exact: true });
        await rankTrigger.focus();
        await page.getByRole('tooltip').waitFor();
        assert.match(await page.getByRole('tooltip').innerText(), /no representan medallas ganadas/);
        await page.keyboard.press('Escape');
        await page.getByRole('tooltip').waitFor({ state: 'hidden' });
        await rankTrigger.hover();
        await page.getByRole('tooltip').waitFor();
        await page.mouse.move(0, 0);
        await rankTrigger.blur();
        await page.goto(origin + '/athletes?nonelite=1');
        await page.getByRole('button', { name: 'Rango por puntaje: Oro, 100 puntos', exact: true }).waitFor();
        assert.equal(await page.getByLabel('Atleta élite', { exact: true }).count(), 0);
        await page.goto(origin + '/athletes?from=2026-01-01&to=2026-12-31');
        await page.getByRole('button', { name: 'Consultar atletas', exact: true }).waitFor();
        await page.getByLabel('Nombre o disciplina').fill('Andrea');
        await page.getByLabel('Estado', { exact: true }).click();
        await page.getByRole('option', { name: 'Inactivo', exact: true }).click();
        await page.getByRole('button', { name: 'Consultar atletas', exact: true }).click();
        await page.waitForURL(/status=inactive/);
        assert.equal(await page.getByLabel('Listado de atletas').locator('[data-slot="card"]').count(), 3);
        assert.equal(await summaryText('Élite'), 'Élite 1 3,8 % del total');
        await page.getByRole('link', { name: 'Siguiente', exact: true }).click();
        await page.waitForURL(/page=2/);
        assert.equal(await summaryText('Élite'), 'Élite 1 3,8 % del total');
        const url = new URL(page.url());
        assert.equal(url.searchParams.get('search'), 'Andrea'); assert.equal(url.searchParams.get('status'), 'inactive'); assert.equal(url.searchParams.get('to'), '2026-12-31');
        await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
        await page.waitForURL((url) => !url.search);
        assert.equal(await page.getByLabel('Nombre o disciplina').inputValue(), '');
        await page.getByRole('button', { name: 'Fecha de registro', exact: true }).click();
        await page.getByRole('dialog').waitFor();
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        await page.getByLabel('Estado', { exact: true }).press('Enter');
        await page.getByRole('option', { name: 'Activo', exact: true }).waitFor(); await page.keyboard.press('Escape');
        for (const query of ['single=1', 'restricted=1']) {
            await page.goto(origin + '/athletes?' + query);
            await page.getByRole('button', { name: 'Consultar atletas', exact: true }).waitFor();
            assert.equal(await page.getByLabel('Federación', { exact: true }).count(), 0);
        }
        for (const [query, expected] of [
            ['', 'En el registro autorizado'],
            ['status=inactive', 'En el registro autorizado'],
            ['search=Andrea', 'Según los filtros aplicados'],
            ['federation_id=1', 'Según los filtros aplicados'],
            ['from=2026-01-01&to=2026-12-31', 'Según los filtros aplicados'],
        ]) {
            await page.goto(origin + '/athletes' + (query ? '?' + query : ''));
            await page.getByRole('button', { name: 'Consultar atletas', exact: true }).waitFor();
            assert.equal(await summaryText('Total de atletas'), 'Total de atletas 26 ' + expected);
            assert.equal(await summaryText('Élite'), 'Élite 1 3,8 % del total');
        }
        await page.getByLabel('Nombre o disciplina').fill('sin resultados');
        await page.getByRole('button', { name: 'Consultar atletas', exact: true }).click();
        await page.getByText('No hay atletas que coincidan con la consulta.').waitFor();
        assert.equal(await summaryText('Total de atletas'), 'Total de atletas 0 Según los filtros aplicados');
        for (const label of ['Activos', 'Inactivos', 'Élite']) assert.equal(await summaryText(label), label + ' 0 Sin atletas para calcular');
        assert.deepEqual(errors, []);
        console.log('PASS: athlete summary, top-right badges, ranks at 0/1/49/50/99/100, elite independence, tooltip keyboard/hover, unknown-age help, 375/768/1440, light/dark, single-line dates, filters, pagination, reset, keyboard, federation visibility, empty state');
        console.log(`Screenshots: ${output}`);
    } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
