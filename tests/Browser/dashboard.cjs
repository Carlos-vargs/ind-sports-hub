// Production assets with synthetic Inertia props; no stored records are changed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const shared = require('./competition-calendar.fixture.json');
const analytics = require('./financial-analytics.cjs');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-dashboard';
function responsePage(url) {
    const u = new URL(url);
    const empty = u.searchParams.has('empty');
    const calendarOnly = u.searchParams.has('calendar');
    const athletesOnly = u.searchParams.has('athletes');
    const denied = u.searchParams.has('denied');
    const financeOnly = u.searchParams.has('finance-only');
    const athletes = !calendarOnly && !denied && !financeOnly;
    const competitions = !athletesOnly && !denied && !financeOnly;
    return { component: 'Dashboard', props: {
        ...shared,
        access: { roles: ['Cuenta de prueba'], scope: 'Federaciones asignadas', federations: ['FFF'], canViewAthletes: athletes, canViewCompetitions: competitions, canViewFederations: !denied && !athletesOnly, canViewUsers: !denied && !calendarOnly && !athletesOnly, canViewBudget: u.searchParams.has('finance') || financeOnly },
        budgetAnalytics: u.searchParams.has('finance') || financeOnly ? analytics(false, empty) : null,
        summary: { federations: empty ? 0 : 1, activeAthletes: empty ? 0 : 36, monthlyActivities: empty ? 0 : 4, users: calendarOnly || athletesOnly || denied ? null : 3 },
        calendarSummary: { year: 2026, registered: empty ? 0 : 12, completed: empty ? 0 : 4, undated: empty ? 0 : 2, upcoming: empty ? 0 : 3 },
        athleteRegistrations: Array.from({ length: 12 }, (_, i) => ({ label: `${['dic.', 'ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.'][i]} ${i === 0 ? 2025 : 2026}`, value: empty ? 0 : i })),
        disciplineDistribution: empty ? [] : [{ name: 'Atletismo', value: 20 }, { name: 'Natación', value: 13 }, { name: 'Otras', value: 3 }],
        recentAthletes: empty ? [] : [{ id: 1, name: 'Atleta de prueba', initials: 'AP', discipline: 'Atletismo', category: null, status: 'active', federation: { id: 1, name: 'Federación de prueba', acronym: 'FFF' }, registeredAt: '2026-11-02' }],
        recentActivities: empty ? [] : [{ id: 1, title: 'Evento registrado', federation: 'FFF', registeredAt: '2026-11-02' }],
    }, url: u.pathname + u.search, version: null, clearHistory: false, encryptHistory: false };
}
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, headless: true, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext();
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => { errors.push(error.message); console.error(error.message); });
        page.on('requestfailed', (request) => console.error('Failed request:', request.url(), request.failure()?.errorText));
        const html = await (await context.request.get(origin)).text();
        await page.route(origin + '/build/**', async (route) => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/logo-ind.png', async (route) => route.fulfill({ response: await route.fetch() }));
        assert(html.includes('data-page='));
        await page.route(origin + '/dashboard**', async (route) => {
            const data = responsePage(route.request().url());
            return route.fulfill({ contentType: 'text/html', body: html.replace(/data-page="[^"]*"/, 'data-page="' + JSON.stringify(data).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"') });
        });
        for (const width of [375, 768, 1440]) {
            for (const theme of ['light', 'dark']) {
                await page.setViewportSize({ width, height: 1000 });
                await page.goto(origin + '/dashboard');
                await page.getByText('Atletas registrados por mes', { exact: true }).waitFor();
                await page.evaluate((value) => localStorage.setItem('ind-sports-hub-theme', value), theme);
                await page.reload();
                await page.getByText('Atletas registrados por mes', { exact: true }).waitFor();
                assert.equal(await page.locator('html').evaluate((el) => el.classList.contains('dark')), theme === 'dark');
                assert(!/demo|demostrativ|12\.5%/i.test(await page.locator('main main').innerText()));
                assert.equal(await page.locator('.recharts-surface').count(), 2);
                await page.getByText('Consultar altas mensuales', { exact: true }).click();
                await page.getByText('nov. 2026', { exact: true }).last().waitFor();
                await page.getByText('Consultar altas mensuales', { exact: true }).click();
                assert.equal(await page.getByText('Otras', { exact: true }).count(), 2);
                assert.equal(await page.getByText('Registro:', { exact: false }).count(), 1);
                if (!(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))) {
                    await page.screenshot({ path: path.join(output, 'overflow.png'), fullPage: true });
                    console.error(await page.evaluate(() => [...document.querySelectorAll('main *')].filter(el => el.getBoundingClientRect().right > innerWidth).slice(0, 12).map(el => ({ tag: el.tagName, class: el.className, width: el.getBoundingClientRect().width, right: el.getBoundingClientRect().right }))));
                    throw new Error(`Overflow at ${width} ${theme}`);
                }
                await page.screenshot({ path: path.join(output, `dashboard-${width}-${theme}.png`), fullPage: true });
                await page.goto(origin + '/dashboard?empty=1');
                await page.getByText('Sin altas en este período', { exact: true }).waitFor();
                await page.getByText('Sin atletas activos registrados', { exact: true }).waitFor();
                assert.equal(await page.getByText('Sin actividad registrada', { exact: true }).count(), 1);
                assert.equal(await page.locator('.recharts-surface').count(), 1);
                assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
                if (width === 375 && theme === 'dark') await page.screenshot({ path: path.join(output, 'dashboard-empty-mobile-dark.png'), fullPage: true });
            }
        }
        await page.goto(origin + '/dashboard?finance=1');
        await page.getByRole('region', { name: 'Análisis de asignaciones' }).waitFor();
        assert.equal(await page.locator('.recharts-surface').count(), 5);
        await page.screenshot({ path: path.join(output, 'dashboard-finance.png'), fullPage: true });
        await page.goto(origin + '/dashboard?finance-only=1');
        await page.getByRole('region', { name: 'Análisis de asignaciones' }).waitFor();
        assert.equal(await page.locator('.recharts-surface').count(), 3);
        assert.equal(await page.getByText('Atletas registrados por mes', { exact: true }).count(), 0);
        await page.screenshot({ path: path.join(output, 'dashboard-finance-only.png'), fullPage: true });
        for (const [query, athletes, calendar, users, federationLink] of [['calendar', false, true, false, false], ['athletes', true, false, false, false], ['denied', false, false, false, false]]) {
            await page.goto(origin + '/dashboard?' + query + '=1');
            await page.getByRole('heading', { name: athletes ? 'Panorama deportivo' : 'Resumen de gestión', exact: true }).waitFor();
            assert.equal(await page.getByText('Atletas registrados por mes', { exact: true }).count(), Number(athletes));
            assert.equal(await page.getByText('Actividad reciente', { exact: true }).count(), Number(calendar));
            assert.equal(await page.getByText('Usuarios con acceso', { exact: true }).count(), Number(users));
            assert.equal(await page.getByRole('link', { name: 'Ver federaciones', exact: true }).count(), Number(federationLink));
        }
        assert.deepEqual(errors, []);
        console.log('PASS: dashboard production assets; 375/768/1440 light/dark, synthetic Inertia props, area/bar charts, financial profiles, empty states, module permissions, no demo labels or page errors; ' + output);
    } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
