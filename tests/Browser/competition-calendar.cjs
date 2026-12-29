const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const seed = require('./competition-calendar.fixture.json');
const production = process.env.IND_TEST_PRODUCTION === '1';
const origin =
    process.env.IND_TEST_ORIGIN ||
    (production ? 'http://ind-sports-hub.test' : 'http://localhost:3001');
const output =
    process.env.IND_SCREENSHOT_DIR ||
    path.join(os.tmpdir(), 'ind-competition-calendar');
fs.mkdirSync(output, { recursive: true });

let exportScenario = 'normal';
let limitedMode = '';
let brandName = null;
let emptyCounts = false;
let zeroComparison = false;
function responsePage(params, errors = {}) {
    const props = structuredClone(seed);
    props.filters = {
        from: params.get('from'),
        to: params.get('to'),
        q: params.get('q') || '',
        status: params.get('status') || null,
        federation_id: params.has('federation_id')
            ? Number(params.get('federation_id'))
            : null,
    };
    const previousDate = (value) => {
        const [year, month, day] = value.split('-').map(Number);
        return `${year - 1}-${String(month).padStart(2, '0')}-${String(Math.min(day, new Date(Date.UTC(year - 1, month, 0)).getUTCDate())).padStart(2, '0')}`;
    };
    props.activityComparison.from = previousDate(
        params.get('from') || '2026-01-01',
    );
    props.activityComparison.to = previousDate(
        params.get('to') || '2026-12-31',
    );
    if (zeroComparison)
        props.activityComparison.counts = {
            total: 0,
            pending: 0,
            planned: 0,
            completed: 0,
            suspended: 0,
            cancelled: 0,
        };
    props.errors = errors;
    if (brandName) {
        props.auth.permissions.accessAllFederations = false;
        props.navigation.federations = [
            { id: 1, name: brandName, acronym: 'FFF' },
        ];
    }
    if (limitedMode) {
        props.auth.permissions.accessAllFederations = false;
        if (limitedMode === 'multiple')
            props.federations.push({
                id: 2,
                name: 'Segunda federación autorizada',
                acronym: 'SEG',
            });
    }
    if (!props.auth.permissions.accessAllFederations)
        props.filters.federation_id = null;
    if (exportScenario === 'no-expenses') props.canViewExpenses = false;
    if (exportScenario === 'unavailable')
        props.exportAvailability = {
            state: 'maintenance',
            message: 'Exportaciones temporalmente no disponibles.',
        };
    if (exportScenario === 'choose-federation') {
        props.federations = [
            ...props.federations,
            { id: 2, name: 'Otra federación ficticia', acronym: 'OTRA' },
        ];
        props.filters.federation_id = null;
    }
    props.statuses = {
        pending: 'Pendiente',
        planned: 'Planificado',
        completed: 'Realizado',
        suspended: 'Suspendido',
        cancelled: 'Cancelado',
    };
    props.types = {
        national: 'Nacional',
        international: 'Internacional',
        open: 'Abierto',
        official: 'Oficial',
    };
    const record = props.competitions.data[0];
    props.competitions.data = Object.keys(props.statuses).map((status, i) => ({
        ...record,
        id: i + 1,
        status,
        title:
            `Actividad ${status}` +
            (i === 1
                ? ' · Encuentro de preparación deportiva con un nombre extenso para verificar el ajuste en varias líneas'
                : ''),
        types:
            i === 4
                ? []
                : i === 0
                  ? ['national', 'international', 'open', 'official']
                  : ['national'],
        ends_on: i === 0 ? '2026-10-20' : null,
        date_precision: 'tentative',
    }));
    props.pending.data = props.competitions.data.map((activity) => ({
        ...activity,
        id: activity.id + 10,
        scheduled_on: null,
        date_precision: 'unknown',
        title: `Sin fecha ${activity.status}`,
        planning_notes: 'Actividad sin fecha confirmada.',
    }));
    if (params.get('q') === 'Copa') {
        props.activityCounts = {
            total: 48,
            pending: 10,
            planned: 12,
            completed: 17,
            suspended: 4,
            cancelled: 5,
        };
        props.competitions.total = 24;
        props.pending.total = 24;
    }
    if (emptyCounts) {
        props.activityCounts = {
            total: 0,
            pending: 0,
            planned: 0,
            completed: 0,
            suspended: 0,
            cancelled: 0,
        };
        props.competitions.data = [];
        props.pending.data = [];
        props.competitions.total = 0;
        props.pending.total = 0;
    }
    if (props.filters.status) {
        const status = props.filters.status;
        props.competitions.data = props.competitions.data.filter(
            (c) => c.status === status,
        );
        props.pending.data = props.pending.data.filter(
            (c) => c.status === status,
        );
        for (const counts of [
            props.activityCounts,
            props.activityComparison.counts,
        ]) {
            const selected = counts[status];
            for (const key of Object.keys(counts))
                counts[key] = key === status || key === 'total' ? selected : 0;
        }
        props.competitions.total = Math.floor(props.activityCounts.total / 2);
        props.pending.total = Math.ceil(props.activityCounts.total / 2);
    }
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
                name: 'desktop-dark',
                viewport: { width: 1280, height: 900 },
                colorScheme: 'dark',
            },
            {
                name: 'tablet-light',
                viewport: { width: 768, height: 1024 },
                colorScheme: 'light',
            },
            {
                name: 'tablet-dark',
                viewport: { width: 768, height: 1024 },
                colorScheme: 'dark',
            },
            {
                name: 'mobile-light',
                viewport: { width: 390, height: 844 },
                colorScheme: 'light',
            },
            {
                name: 'mobile-dark',
                viewport: { width: 390, height: 844 },
                colorScheme: 'dark',
            },
        ]) {
            if (
                process.env.IND_TEST_LAYOUT &&
                !scenario.name.startsWith(process.env.IND_TEST_LAYOUT)
            )
                continue;
            const context = await browser.newContext(scenario);
            const page = await context.newPage();
            page.setDefaultTimeout(10000);
            const runtimeErrors = [];
            const requests = [];
            const downloads = [];
            exportScenario = 'normal';
            await page.route('**/federations/*/calendar/*', async (route) => {
                const request = route.request();
                downloads.push(request);
                const requested = new URL(request.url());
                const excel = requested.pathname.endsWith('/excel');
                const prefix =
                    {
                        participants: 'participantes',
                        results: 'resultados',
                        expenses: 'gastos',
                    }[requested.searchParams.get('include[]')] ?? 'calendario';
                await route.fulfill({
                    headers: {
                        'Content-Type': excel
                            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
                            : 'application/pdf',
                        'Content-Disposition': `attachment; filename="${prefix}-ficticio.${excel ? 'xlsx' : 'pdf'}"`,
                    },
                    body: 'Synthetic download fixture',
                });
            });
            let applied = new URLSearchParams({
                from: '2026-01-01',
                to: '2026-12-31',
            });
            page.on('pageerror', (error) => runtimeErrors.push(error.message));
            const html = production
                ? await (await context.request.get(origin)).text()
                : null;
            const render = (data) =>
                html.replace(
                    /data-page="[^"]*"/,
                    'data-page="' +
                        JSON.stringify(data)
                            .replace(/&/g, '&amp;')
                            .replace(/"/g, '&quot;')
                            .replace(/</g, '&lt;') +
                        '"',
                );
            if (production) {
                const forwardAsset = async (route) => {
                    try {
                        await route.fulfill({
                            response: await route.fetch({ maxRetries: 2 }),
                        });
                    } catch (error) {
                        // Full page navigation can cancel an asset while its upstream response arrives.
                        if (
                            !/Route is already handled|Fetch response has been disposed|Target.*closed/.test(
                                error.message,
                            )
                        )
                            throw error;
                    }
                };
                await page.route(origin + '/build/**', forwardAsset);
                await page.route(origin + '/logo-ind.png', forwardAsset);
            }
            await page.route('**/competitions?**', async (route) => {
                if (!route.request().headers()['x-inertia']) {
                    if (production)
                        return route.fulfill({
                            contentType: 'text/html',
                            body: render(responsePage(applied)),
                        });
                    return route.continue();
                }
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
                origin +
                    (production
                        ? '/competitions?from=2026-01-01&to=2026-12-31'
                        : '/tests/Browser/competition-calendar.html'),
            );
            await page
                .getByRole('heading', {
                    name: 'Calendario y competencias',
                    level: 2,
                })
                .waitFor();
            const assertActivityStates = async () => {
                for (const [label, tone] of [
                    ['Pendiente', 'warning'],
                    ['Planificado', 'warning'],
                    ['Realizado', 'success'],
                    ['Suspendido', 'danger'],
                    ['Cancelado', 'danger'],
                ]) {
                    const badges = page
                        .locator('[data-slot="badge"]')
                        .filter({ hasText: new RegExp('^' + label + '$') });
                    assert.equal(
                        await badges.count(),
                        2,
                        `${label} in calendar and undated activities`,
                    );
                    for (const badge of await badges.all()) {
                        assert.equal(
                            await badge.getAttribute('data-variant'),
                            tone,
                        );
                        assert(
                            await badge.evaluate((element) => {
                                const card =
                                    element.closest('[data-slot="card"]');
                                const header = element.parentElement;
                                const content = card.querySelector(
                                    '[data-slot="card-content"]',
                                );
                                const title = content.querySelector('a');
                                const box = element.getBoundingClientRect(),
                                    row = header.getBoundingClientRect(),
                                    link = title.getBoundingClientRect();
                                return (
                                    Math.abs(box.top - row.top) < 1 &&
                                    Math.abs(box.right - row.right) < 1 &&
                                    link.top >= row.bottom &&
                                    getComputedStyle(content).rowGap ===
                                        '8px' &&
                                    card.scrollWidth <= card.clientWidth
                                );
                            }),
                            'Status at top right, title below header, compact spacing and no overflow',
                        );
                    }
                }
                const typeBadges = page.locator(
                    '[data-slot="badge"][data-variant="secondary"]',
                );
                assert.equal(await typeBadges.count(), 14);
                assert.equal(
                    await page
                        .getByText('Tipo sin registrar', { exact: true })
                        .count(),
                    2,
                );
                assert.equal(
                    await page
                        .getByText('Fecha pendiente · FFF', { exact: true })
                        .count(),
                    5,
                );
                assert.equal(
                    await page
                        .getByText('Actividad sin fecha confirmada.', {
                            exact: true,
                        })
                        .count(),
                    5,
                );
                for (const badge of await typeBadges.all()) {
                    assert.match(
                        await badge.getAttribute('class'),
                        /bg-secondary/,
                    );
                    assert(
                        !(await badge.getAttribute('class')).includes('blue-'),
                    );
                    assert(
                        await badge.evaluate(
                            (el) => el.scrollWidth <= el.clientWidth,
                        ),
                        'Type label fits its card',
                    );
                }
                for (const badge of await page
                    .getByText('Fecha tentativa', { exact: true })
                    .all()) {
                    assert.notEqual(
                        await badge.getAttribute('data-variant'),
                        'success',
                    );
                }
                assert(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <=
                            window.innerWidth,
                    ),
                );
            };
            const assertCounts = async (values) => {
                const summary = page.getByRole('region', {
                    name: 'Resumen de actividades',
                });
                assert.equal(await summary.getByRole('group').count(), 4);
                assert.equal(await summary.locator('button, a').count(), 0);
                const labels = [
                    'Total de actividades',
                    'Realizadas',
                    'Pendientes y planificadas',
                    'Suspendidas y canceladas',
                ];
                for (let i = 0; i < labels.length; i++) {
                    const card = summary.getByRole('group', {
                        name: labels[i],
                        exact: true,
                    });
                    assert.equal(
                        await card
                            .locator('[data-slot=activity-count]')
                            .textContent(),
                        String(values[i]),
                    );
                    assert(
                        await card.evaluate((element) => {
                            const canvas = document
                                .createElement('canvas')
                                .getContext('2d');
                            const lum = (color) => {
                                canvas.fillStyle = color;
                                canvas.fillRect(0, 0, 1, 1);
                                const rgb = [
                                    ...canvas.getImageData(0, 0, 1, 1).data,
                                ]
                                    .slice(0, 3)
                                    .map((v) => {
                                        v /= 255;
                                        return v <= 0.04045
                                            ? v / 12.92
                                            : ((v + 0.055) / 1.055) ** 2.4;
                                    });
                                return (
                                    rgb[0] * 0.2126 +
                                    rgb[1] * 0.7152 +
                                    rgb[2] * 0.0722
                                );
                            };
                            const style = getComputedStyle(element);
                            const neutral = document.createElement('div');
                            neutral.className =
                                'bg-card text-card-foreground border';
                            document.body.append(neutral);
                            const reference = getComputedStyle(neutral);
                            const neutralColors =
                                style.backgroundColor ===
                                    reference.backgroundColor &&
                                style.color === reference.color &&
                                style.borderTopColor ===
                                    reference.borderTopColor;
                            neutral.remove();
                            const header = element.firstElementChild;
                            const neutralHeader =
                                getComputedStyle(header).borderBottomWidth ===
                                '1px';
                            const a = lum(style.color),
                                b = lum(style.backgroundColor);
                            return (
                                (Math.max(a, b) + 0.05) /
                                    (Math.min(a, b) + 0.05) >=
                                    4.5 &&
                                element.scrollWidth <= element.clientWidth &&
                                neutralColors &&
                                neutralHeader
                            );
                        }),
                        'Neutral metric with divided header, readable contrast and no overflow',
                    );
                }
                const formatter = new Intl.NumberFormat('es-NI', {
                    style: 'percent',
                    maximumFractionDigits: 1,
                    signDisplay: 'exceptZero',
                });
                for (let i = 0; i < labels.length; i++) {
                    const previous = zeroComparison ? 0 : [40, 10, 20, 10][i];
                    const card = summary.getByRole('group', {
                        name: labels[i],
                        exact: true,
                    });
                    const color = ['blue', 'emerald', 'amber', 'red'][i];
                    const header = card.locator(':scope > div').first();
                    const square = header.locator('div').first();
                    assert.match(
                        await square.getAttribute('class'),
                        new RegExp(
                            `bg-${color}-100 text-${color}-900 dark:bg-${color}-200 dark:text-${color}-950`,
                        ),
                    );
                    assert(
                        await header.evaluate((el) => {
                            const style = getComputedStyle(el),
                                box =
                                    el.firstElementChild.getBoundingClientRect();
                            return (
                                style.paddingTop === '8px' &&
                                style.paddingBottom === '8px' &&
                                style.minHeight !== '64px' &&
                                box.width === 28 &&
                                box.height === 28 &&
                                getComputedStyle(el.nextElementSibling)
                                    .paddingTop === '12px'
                            );
                        }),
                        'Compact header with a 28px icon square and reduced number spacing',
                    );
                    const trend = card.locator('p').last();
                    const expected = formatter.format(
                        previous === 0 ? 0 : (values[i] - previous) / previous,
                    );
                    assert.equal(
                        await trend
                            .locator(':scope > span')
                            .first()
                            .locator('span')
                            .first()
                            .textContent(),
                        expected,
                    );
                    assert(
                        (await trend.textContent()).includes(`(${previous})`),
                    );
                    const neutral = previous === 0 || values[i] === previous;
                    const arrow = neutral
                        ? 'arrow-right'
                        : values[i] > previous
                          ? 'arrow-up-right'
                          : 'arrow-down-right';
                    assert(
                        await trend.locator(`svg.lucide-${arrow}`).count(),
                        'Trend arrow matches the displayed variation',
                    );
                    if (neutral)
                        assert.match(
                            await trend
                                .locator(':scope > span')
                                .first()
                                .getAttribute('class'),
                            /text-muted-foreground/,
                        );
                }
                assert.equal(await summary.locator('canvas').count(), 0);
                assert.equal(values[0], values[1] + values[2] + values[3]);
                const columns = await summary
                    .locator('.grid')
                    .first()
                    .evaluate(
                        (el) =>
                            getComputedStyle(el).gridTemplateColumns.split(' ')
                                .length,
                    );
                assert.equal(columns, scenario.viewport.width < 1280 ? 2 : 4);
                const tops = await summary
                    .locator('[data-slot="activity-count"]')
                    .evaluateAll((elements) =>
                        elements.map((el) => el.getBoundingClientRect().top),
                    );
                for (let i = 0; i < tops.length; i += columns) {
                    for (let j = i + 1; j < i + columns; j++)
                        assert(
                            Math.abs(tops[i] - tops[j]) < 1,
                            'Counts align even when a header wraps',
                        );
                }
            };
            if (production) await assertActivityStates();
            await assertCounts([42, 15, 20, 7]);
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
            await assertCounts([42, 15, 20, 7]);
            // Pending filters explain why reports are unavailable until consulted.
            assert.equal(await page.getByRole('checkbox').count(), 0);
            const exportButton = () =>
                page.getByRole('button', {
                    name: 'Descargar calendario',
                    exact: true,
                });
            const openExport = async (label) => {
                await exportButton().click();
                await page
                    .getByRole('menuitem', { name: label, exact: true })
                    .click();
            };
            assert.equal(
                await exportButton().locator('xpath=ancestor::form').count(),
                1,
            );
            assert.equal(
                await page
                    .getByRole('button', { name: 'Calendario', exact: true })
                    .count(),
                0,
            );
            assert(
                await exportButton().evaluate((button) => {
                    const box = button.getBoundingClientRect(),
                        form = button.closest('form').getBoundingClientRect();
                    return box.left >= form.left && box.right <= form.right;
                }),
                'Download action fits the filter form',
            );
            assert(await exportButton().isDisabled());
            const exportHelp = page.getByRole('group', {
                name: 'Ayuda de reportes',
                exact: true,
            });
            await exportHelp.hover();
            await page
                .getByRole('tooltip')
                .filter({ hasText: 'Consulta el calendario para descargar' })
                .waitFor();
            await exportHelp.focus();
            await page.keyboard.press('Enter');
            assert.equal(
                await page.getByRole('menu').count(),
                0,
                'Disabled help never opens the download menu',
            );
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
            await page.waitForFunction(
                (el) => !el.disabled,
                await exportButton().elementHandle(),
            );
            await page.mouse.move(0, 0);
            await exportButton().hover();
            await page
                .getByRole('tooltip')
                .filter({ hasText: 'Descargar reportes' })
                .waitFor();
            await openExport('Calendario');
            const dialog = page.getByRole('dialog');
            await dialog
                .getByRole('heading', {
                    name: 'Descargar calendario',
                    exact: true,
                })
                .waitFor();
            const excel = new URL(
                await dialog
                    .getByRole('link', { name: 'Descargar Excel', exact: true })
                    .getAttribute('href'),
                origin,
            );
            assert.equal(excel.searchParams.get('from'), '2026-12-28');
            assert.equal(excel.searchParams.get('q'), null);
            assert.equal(excel.searchParams.get('include[]'), null);
            await dialog
                .getByRole('button', { name: 'Cancelar', exact: true })
                .click();
            await page.waitForFunction(
                (element) => element === document.activeElement,
                await exportButton().elementHandle(),
            );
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
            await assertCounts([48, 17, 22, 9]);
            await page.screenshot({
                animations: 'disabled',
                path: path.join(output, `activity-counts-${scenario.name}.png`),
            });
            const checkDownloads = async (clickDownloads = false) => {
                for (const [label, key] of [
                    ['Calendario', null],
                    ['Participantes', 'participants'],
                    ['Resultados', 'results'],
                    ['Gastos', 'expenses'],
                ]) {
                    for (const format of ['PDF', 'Excel']) {
                        await openExport(label);
                        await dialog
                            .getByRole('heading', {
                                name: 'Descargar ' + label.toLowerCase(),
                                exact: true,
                            })
                            .waitFor();
                        assert(
                            (await dialog.innerText()).includes(
                                'FFF · 28/12/2026 – 03/01/2027',
                            ),
                        );
                        const expectedDescription =
                            key === 'expenses'
                                ? 'Incluye gastos, financiación y totales.'
                                : key
                                  ? `Incluye únicamente ${label.toLowerCase()}.`
                                  : 'Incluye el resumen de las actividades del calendario.';
                        assert(
                            (await dialog.innerText()).includes(
                                expectedDescription,
                            ),
                        );
                        assert(
                            !(await dialog.innerText()).includes(
                                'Incluye el calendario y',
                            ),
                        );
                        const link = dialog.getByRole('link', {
                            name: 'Descargar ' + format,
                            exact: true,
                        });
                        const href = new URL(
                            await link.getAttribute('href'),
                            origin,
                        );
                        assert(
                            href.pathname.endsWith(
                                '/federations/1/calendar/' +
                                    format.toLowerCase(),
                            ),
                        );
                        assert.equal(
                            href.searchParams.get('from'),
                            '2026-12-28',
                        );
                        assert.equal(href.searchParams.get('to'), '2027-01-03');
                        assert.equal(href.searchParams.get('q'), 'Copa');
                        assert.deepEqual(
                            href.searchParams.getAll('include[]'),
                            key ? [key] : [],
                        );
                        assert.equal(href.searchParams.get('page'), null);
                        assert.equal(await link.locator('svg').count(), 1);
                        assert(
                            (await link.getAttribute('class')).includes(
                                format === 'PDF' ? 'bg-red-' : 'bg-emerald-',
                            ),
                        );
                        assert(
                            await dialog.evaluate(
                                (el) => el.scrollWidth <= el.clientWidth,
                            ),
                        );
                        if (clickDownloads) {
                            const [download] = await Promise.all([
                                page.waitForEvent('download'),
                                link.click(),
                            ]);
                            assert(
                                download
                                    .suggestedFilename()
                                    .endsWith(
                                        format === 'PDF' ? '.pdf' : '.xlsx',
                                    ),
                            );
                            assert(
                                download
                                    .suggestedFilename()
                                    .startsWith(label.toLowerCase() + '-'),
                                'Downloaded filename matches only the selected report',
                            );
                            assert.equal(
                                downloads.at(-1).headers()['x-inertia'],
                                undefined,
                            );
                        } else {
                            await page.keyboard.press('Escape');
                        }
                        await dialog.waitFor({ state: 'detached' });
                        await page.waitForFunction(
                            (element) => element === document.activeElement,
                            await exportButton().elementHandle(),
                        );
                    }
                }
            };
            await checkDownloads(true);
            await page
                .getByRole('navigation', { name: 'Paginación de competencias' })
                .getByRole('link', { name: 'Siguiente', exact: true })
                .click();
            await page.getByText('Página 2 de 2', { exact: true }).waitFor();
            await assertActivityStates();
            await assertCounts([48, 17, 22, 9]);
            assert.equal(await page.getByRole('checkbox').count(), 0);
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
            await checkDownloads();
            assert.equal(await page.getByRole('checkbox').count(), 0);
            assert.equal(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
                true,
            );
            await page.screenshot({
                animations: 'disabled',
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
            await page.waitForFunction(
                (element) => element === document.activeElement,
                await trigger.elementHandle(),
            );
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
            if (production) {
                await page
                    .getByRole('button', {
                        name: 'Consultar calendario',
                        exact: true,
                    })
                    .click();
                await page.waitForFunction(() => {
                    const button = document.querySelector(
                        'button[aria-label="Descargar calendario"]',
                    );
                    return button && !button.disabled;
                });
                await exportButton().focus();
                await page.keyboard.press('Enter');
                await page
                    .getByRole('menuitem', { name: 'Resultados', exact: true })
                    .press('Enter');
                await dialog.waitFor();
                await page.keyboard.press('Escape');
                await page.waitForFunction(
                    (element) => element === document.activeElement,
                    await exportButton().elementHandle(),
                );
                exportScenario = 'no-expenses';
                await page.reload();
                await exportButton().waitFor();
                await exportButton().click();
                assert.equal(
                    await page
                        .getByRole('menuitem', { name: 'Gastos', exact: true })
                        .count(),
                    0,
                );
                assert.equal(
                    await page
                        .getByRole('menuitem', {
                            name: 'Participantes',
                            exact: true,
                        })
                        .count(),
                    1,
                );
                await page.keyboard.press('Escape');
                exportScenario = 'unavailable';
                await page.reload();
                await page
                    .getByText('Exportaciones no disponibles', { exact: true })
                    .waitFor();
                assert(await exportButton().isDisabled());
                await page
                    .getByRole('group', {
                        name: 'Ayuda de reportes',
                        exact: true,
                    })
                    .hover();
                await page
                    .getByRole('tooltip')
                    .filter({
                        hasText: 'Exportaciones temporalmente no disponibles.',
                    })
                    .waitFor();

                exportScenario = 'choose-federation';
                await page.reload();
                await page
                    .getByRole('heading', {
                        name: 'Calendario y competencias',
                        level: 2,
                    })
                    .waitFor();
                assert(await exportButton().isDisabled());
                const federationHelp = page.getByRole('group', {
                    name: 'Ayuda de reportes',
                    exact: true,
                });
                await federationHelp.focus();
                await page
                    .getByRole('tooltip')
                    .filter({ hasText: 'Filtra por federación para descargar' })
                    .waitFor();

                exportScenario = 'normal';
                await page.reload();
                await exportButton().waitFor();
                await openExport('Participantes');
                await page.screenshot({
                    animations: 'disabled',
                    path: path.join(
                        output,
                        `calendar-export-dialog-${scenario.name}.png`,
                    ),
                    fullPage: true,
                });
                await dialog
                    .getByRole('button', { name: 'Cancelar', exact: true })
                    .click();
            }
            if (production) {
                await page.screenshot({
                    animations: 'disabled',
                    path: path.join(
                        output,
                        `activity-status-list-${scenario.name}.png`,
                    ),
                    fullPage: true,
                });
                await page.route(
                    /\/competitions\/\d+(?:\?.*)?$/,
                    async (route) => {
                        const id = Number(
                            new URL(route.request().url()).pathname
                                .split('/')
                                .pop(),
                        );
                        const data = responsePage(applied);
                        const activity = data.props.competitions.data.find(
                            (c) => c.id === id,
                        );
                        const detail = {
                            ...data,
                            component: 'Competitions/Show',
                            url: '/competitions/' + id,
                            props: {
                                ...data.props,
                                competition: {
                                    ...activity,
                                    // Long titles exercise calendar cards; detail checks retain their original fixture.
                                    title: `Actividad ${activity.status}`,
                                    calendar_year: 2026,
                                    activity_kind: 'competition',
                                    categories: [],
                                },
                                activeTab: 'general',
                                kinds: { competition: 'Competencia' },
                                documents: [],
                                canUpdate: false,
                                canViewDocuments: false,
                                canViewExpenses: false,
                                canManageExpenses: false,
                                categories: [],
                                modalities: [],
                                teams: [],
                                linkedUsers: [],
                                changes: [],
                                participantCounts: {},
                                bulkSummary: null,
                                bulkRequestKey:
                                    '00000000-0000-4000-8000-000000000001',
                            },
                        };
                        if (route.request().headers()['x-inertia'])
                            return route.fulfill({
                                headers: { 'x-inertia': 'true' },
                                json: detail,
                            });
                        return route.fulfill({
                            contentType: 'text/html',
                            body: render(detail),
                        });
                    },
                );
                for (const [index, [label, tone]] of [
                    ['Pendiente', 'warning'],
                    ['Planificado', 'warning'],
                    ['Realizado', 'success'],
                    ['Suspendido', 'danger'],
                    ['Cancelado', 'danger'],
                ].entries()) {
                    await page.goto(origin + '/competitions/' + (index + 1));
                    const badge = page
                        .locator('[data-slot="badge"]')
                        .filter({ hasText: new RegExp('^' + label + '$') });
                    await badge.waitFor();
                    assert.equal(
                        await badge.getAttribute('data-variant'),
                        tone,
                    );
                    assert.equal(
                        await page
                            .getByText('Fecha tentativa', { exact: true })
                            .getAttribute('data-variant'),
                        'outline',
                    );
                    assert(
                        await page.evaluate(
                            () =>
                                document.documentElement.scrollWidth <=
                                window.innerWidth,
                        ),
                    );
                }
                await page.screenshot({
                    animations: 'disabled',
                    path: path.join(
                        output,
                        `activity-status-detail-${scenario.name}.png`,
                    ),
                    fullPage: true,
                });
            }
            if (production) {
                for (const name of [
                    'Federación ficticia',
                    'Federación Nicaragüense de Karate Do',
                    'Federación Nicaragüense de Deportes y Actividades de Alto Rendimiento',
                    'Federación' + 'Deportes'.repeat(20),
                ]) {
                    brandName = name;
                    await page.goto(origin + '/competitions?' + applied);
                    const mobile = scenario.viewport.width < 768;
                    if (mobile)
                        await page
                            .getByRole('button', {
                                name: 'Toggle Sidebar',
                                exact: true,
                            })
                            .first()
                            .click();
                    const heading = page.getByTitle(name, { exact: true });
                    await heading.waitFor();
                    const metrics = await heading.evaluate((element) => {
                        const box = element.getBoundingClientRect();
                        const parent =
                            element.parentElement.getBoundingClientRect();
                        const header = element
                            .closest('[data-sidebar="header"]')
                            .getBoundingClientRect();
                        const style = getComputedStyle(element);
                        return {
                            height: box.height,
                            width: box.width,
                            lineHeight: Number.parseFloat(style.lineHeight),
                            clamp: style.webkitLineClamp,
                            display: style.display,
                            fits:
                                box.top >= header.top &&
                                parent.bottom <= header.bottom &&
                                box.left >= header.left &&
                                box.right <= header.right,
                        };
                    });
                    assert.equal(metrics.clamp, '2');
                    assert.notEqual(metrics.display, 'block');
                    assert(
                        metrics.height <= metrics.lineHeight * 2 + 1,
                        'At most two lines',
                    );
                    assert(
                        metrics.fits,
                        'Name and subtitle fit sidebar header',
                    );
                    assert.equal(await heading.textContent(), name);
                    const logo = page.locator(
                        '[data-sidebar="header"] img:visible',
                    );
                    const logoBounds = await logo.evaluate((img) => {
                        const box = img.getBoundingClientRect(),
                            header = img
                                .closest('[data-sidebar="header"]')
                                .getBoundingClientRect();
                        return (
                            box.width > 0 &&
                            box.height > 0 &&
                            box.left >= header.left &&
                            box.right <= header.right &&
                            box.top >= header.top &&
                            box.bottom <= header.bottom
                        );
                    });
                    assert(logoBounds, 'Logo fits header');
                    if (name.includes('Karate'))
                        await page.screenshot({
                            animations: 'disabled',
                            path: path.join(
                                output,
                                `federation-brand-${scenario.name}.png`,
                            ),
                        });
                    if (mobile) {
                        await page.keyboard.press('Escape');
                    } else {
                        await page
                            .getByRole('button', {
                                name: 'Toggle Sidebar',
                                exact: true,
                            })
                            .first()
                            .click();
                        await heading.waitFor({ state: 'hidden' });
                        const compact = page.locator(
                            '[data-sidebar="header"] img:visible',
                        );
                        assert.equal(await compact.count(), 1);
                        assert(
                            await compact.evaluate((img) => {
                                const box = img.getBoundingClientRect(),
                                    header = img
                                        .closest('[data-sidebar="header"]')
                                        .getBoundingClientRect();
                                return (
                                    box.width > 0 &&
                                    box.left >= header.left &&
                                    box.right <= header.right
                                );
                            }),
                            'Compact logo fits header',
                        );
                        await page
                            .getByRole('button', {
                                name: 'Toggle Sidebar',
                                exact: true,
                            })
                            .first()
                            .click();
                    }
                }
                brandName = null;
                console.log(
                    'PASS ' +
                        scenario.name +
                        ': federation header, short/long/unbroken names, two lines, full title, mobile/compact logo',
                );
            }
            if (production) {
                emptyCounts = true;
                await page.reload();
                await page
                    .getByRole('region', { name: 'Resumen de actividades' })
                    .waitFor();
                await assertCounts([0, 0, 0, 0]);
                zeroComparison = true;
                await page.reload();
                await page
                    .getByRole('region', { name: 'Resumen de actividades' })
                    .waitFor();
                await assertCounts([0, 0, 0, 0]);
                emptyCounts = false;
                await page.reload();
                await page
                    .getByRole('region', { name: 'Resumen de actividades' })
                    .waitFor();
                await assertCounts([48, 17, 22, 9]);
                zeroComparison = false;
            }
            if (production) {
                const base =
                    'from=2026-12-28&to=2027-01-03&q=Copa&federation_id=1';
                await page.goto(origin + '/competitions?' + base);
                const stateFilter = page.getByRole('combobox', {
                    name: 'Estado',
                    exact: true,
                });
                await stateFilter.waitFor();
                await stateFilter.click();
                for (const label of [
                    'Todos los estados',
                    'Pendiente',
                    'Planificado',
                    'Realizado',
                    'Suspendido',
                    'Cancelado',
                ])
                    assert.equal(
                        await page
                            .getByRole('option', { name: label, exact: true })
                            .count(),
                        1,
                    );
                await page
                    .getByRole('option', { name: 'Realizado', exact: true })
                    .click();
                await assertCounts([48, 17, 22, 9]);
                assert(await exportButton().isDisabled());
                await page
                    .getByRole('group', {
                        name: 'Ayuda de reportes',
                        exact: true,
                    })
                    .focus();
                await page
                    .getByRole('tooltip')
                    .filter({
                        hasText: 'Consulta el calendario para descargar',
                    })
                    .waitFor();
                await page
                    .getByRole('button', {
                        name: 'Consultar calendario',
                        exact: true,
                    })
                    .click();
                await page.waitForURL(/status=completed/);
                const summary = page.getByRole('region', {
                    name: 'Resumen de actividades',
                });
                for (const [label, value] of [
                    ['Total de actividades', 17],
                    ['Realizadas', 17],
                    ['Pendientes y planificadas', 0],
                    ['Suspendidas y canceladas', 0],
                ])
                    assert.equal(
                        await summary
                            .getByRole('group', { name: label, exact: true })
                            .locator('[data-slot=activity-count]')
                            .textContent(),
                        String(value),
                    );
                assert.equal(
                    await page
                        .locator('[data-slot=badge][data-variant=success]')
                        .count(),
                    2,
                );
                assert.equal(
                    await page
                        .locator(
                            '[data-slot=badge][data-variant=warning], [data-slot=badge][data-variant=danger]',
                        )
                        .count(),
                    0,
                );
                for (const format of ['PDF', 'Excel']) {
                    await openExport('Calendario');
                    const link = page.getByRole('link', {
                        name: 'Descargar ' + format,
                        exact: true,
                    });
                    assert.equal(
                        new URL(
                            await link.getAttribute('href'),
                            origin,
                        ).searchParams.get('status'),
                        'completed',
                    );
                    await Promise.all([
                        page.waitForEvent('download'),
                        link.click(),
                    ]);
                }
                await page
                    .getByRole('navigation', {
                        name: 'Paginación de competencias',
                    })
                    .getByRole('link', { name: 'Siguiente', exact: true })
                    .click();
                await page.waitForURL(/page=2/);
                assert.equal(
                    new URL(page.url()).searchParams.get('status'),
                    'completed',
                );
                await stateFilter.click();
                await page
                    .getByRole('option', {
                        name: 'Todos los estados',
                        exact: true,
                    })
                    .click();
                await page
                    .getByRole('button', {
                        name: 'Consultar calendario',
                        exact: true,
                    })
                    .click();
                await page.waitForURL((url) => !url.searchParams.has('status'));
                await assertCounts([48, 17, 22, 9]);
                for (const mode of ['single', 'multiple']) {
                    limitedMode = mode;
                    await page.goto(origin + '/competitions?' + base);
                    await stateFilter.waitFor();
                    assert.equal(
                        await page
                            .getByRole('combobox', {
                                name: 'Federación',
                                exact: true,
                            })
                            .count(),
                        0,
                    );
                    await openExport('Calendario');
                    if (mode === 'multiple') {
                        assert.equal(
                            await page
                                .getByRole('link', {
                                    name: 'Descargar PDF',
                                    exact: true,
                                })
                                .count(),
                            0,
                        );
                        await page
                            .getByRole('combobox', {
                                name: 'Federación del reporte',
                                exact: true,
                            })
                            .click();
                        assert.equal(await page.getByRole('option').count(), 2);
                        await page
                            .getByRole('option', {
                                name: 'SEG · Segunda federación autorizada',
                                exact: true,
                            })
                            .click();
                    }
                    const link = page.getByRole('link', {
                        name: 'Descargar PDF',
                        exact: true,
                    });
                    const href = new URL(
                        await link.getAttribute('href'),
                        origin,
                    );
                    assert(
                        href.pathname.includes(
                            '/federations/' +
                                (mode === 'multiple' ? '2' : '1') +
                                '/',
                        ),
                    );
                    await Promise.all([
                        page.waitForEvent('download'),
                        link.click(),
                    ]);
                    await page
                        .getByRole('button', {
                            name: 'Consultar calendario',
                            exact: true,
                        })
                        .click();
                    await page.waitForURL(
                        (url) => !url.searchParams.has('federation_id'),
                    );
                    assert.equal(
                        await page
                            .getByRole('combobox', {
                                name: 'Federación',
                                exact: true,
                            })
                            .count(),
                        0,
                    );
                }
                limitedMode = '';
                console.log(
                    'PASS ' +
                        scenario.name +
                        ': status filter/drafts/counts/pagination/downloads and limited single/multiple federation exports',
                );
            }
            assert.deepEqual(runtimeErrors, []);
            console.log(
                'PASS ' +
                    scenario.name +
                    ': real Inertia page, range, query, exports, pagination, errors, keyboard, activity colors in calendar/undated/detail, filter ellipsis/menu, export content/format/dialog/downloads/permissions/focus',
            );
            // Do not wait for asset requests cancelled by the final reload.
            await page.unrouteAll({ behavior: 'ignoreErrors' });
            await context.close();
        }
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
