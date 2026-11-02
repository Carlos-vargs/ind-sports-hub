// Production Inertia pages with synthetic data. All writes are intercepted.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const shared = require('./competition-calendar.fixture.json');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output =
    process.env.IND_SCREENSHOT_DIR ||
    path.join(os.tmpdir(), 'ind-event-budget');
const root = path.resolve(__dirname, '../..');
fs.mkdirSync(output, { recursive: true });
const competition = {
    id: 4,
    federation_id: 1,
    title: 'Copa ficticia',
    federation: { name: 'Federación ficticia' },
    calendar_year: 2026,
    scheduled_on: '2026-10-24',
    status: 'planned',
    activity_kind: 'competition',
    date_precision: 'exact',
    categories: [],
    types: [],
};
const expenses = [
    {
        id: 1,
        concept: 'Transporte previsto',
        amount: '100.00',
        currency: 'NIO',
    },
    {
        id: 2,
        concept: 'Alimentación prevista',
        amount: '50.00',
        currency: 'NIO',
    },
    { id: 3, concept: 'Hospedaje previsto', amount: '30.00', currency: 'USD' },
].map((e) => ({
    ...e,
    kind: 'planned',
    notes: null,
    funding_status: 'not_applicable',
    budget_allocation_id: null,
    lock_version: 0,
    voided_at: null,
}));
const groups = [
    { currency: 'NIO', amount: '150.00', count: 2 },
    { currency: 'USD', amount: '30.00', count: 1 },
];
const account = {
    id: 1,
    bank_code: 'banpro',
    account_number: '00001234',
    holder: 'Federación ficticia',
    label: null,
    currency: 'NIO',
};
const federations = [
    {
        id: 1,
        name: 'Federación ficticia',
        acronym: 'FFF',
        bank_accounts: [
            account,
            { ...account, id: 2, currency: 'USD', account_number: 'USD1234' },
        ],
    },
];
const paginated = (data) => ({
    data,
    total: data.length,
    current_page: 1,
    last_page: 1,
    prev_page_url: null,
    next_page_url: null,
});
let record = null;
let revision = 1;
let requestable = groups;
let expenseScenario = 'planned';
const financialExpenses = [
    { ...expenses[0], kind: 'executed', funding_status: 'pending' },
    {
        ...expenses[1],
        kind: 'executed',
        funding_status: 'pending',
        budget_allocation_id: 10,
    },
    {
        ...expenses[2],
        kind: 'executed',
        funding_status: 'linked',
        budget_allocation_id: 10,
    },
    { ...expenses[0], id: 4, voided_at: '2026-10-24T12:00:00Z' },
    { ...expenses[0], id: 5 },
];
function responsePage(url) {
    let component, props;
    const u = new URL(url);
    if (u.pathname === '/competitions/4') {
        component = 'Competitions/Show';
        props = {
            competition,
            activeTab: 'expenses',
            types: {},
            statuses: { planned: 'Planificada' },
            kinds: { competition: 'Competencia' },
            documents: [],
            canUpdate: true,
            canViewDocuments: false,
            canViewExpenses: true,
            canManageExpenses: true,
            categories: [],
            modalities: [],
            teams: [],
            linkedUsers: [],
            changes: [],
            participantCounts: {},
            bulkRequestKey: '00000000-0000-4000-8000-000000000001',
            bulkSummary: null,
        };
    } else if (u.pathname === '/budget') {
        component = 'Budget/Index';
        props = {
            allocations: paginated(
                ['pending', 'accepted', 'cancelled'].map((status, index) => ({
                    id: 10 + index,
                    reference: `IND-ESTADO-${status}`,
                    status,
                    amount: '100.00',
                    currency: 'NIO',
                    federation: competition.federation,
                    period_month: 10,
                    period_year: 2026,
                    issued_on: '2026-10-24',
                })),
            ),
            canCreate: true,
            filters: {},
            pendingRequestsCount: record?.status === 'pending' ? 1 : 0,
        };
    } else if (u.pathname === '/budget/create') {
        component = 'Budget/Create';
        props = {
            federations,
            selectedFederationId: 1,
            today: '2026-10-24',
            year: 2026,
            month: 10,
            banks: { banpro: 'BANPRO' },
            fundingRequest: {
                id: record.id,
                amount: record.amount,
                currency: record.currency,
                title: competition.title,
                concept: 'Presupuesto para ' + competition.title,
                exchange_rate: '36.6243',
                equivalents: { NIO: '150.00', USD: '4.10' },
            },
        };
    } else if (u.pathname === '/budget/10') {
        component = 'Budget/Show';
        props = {
            activeTab: u.searchParams.get('tab') || 'document',
            allocation: {
                id: 10,
                reference: 'IND-ESTADO-pending',
                status: 'accepted',
                amount: '100.00',
                currency: 'NIO',
                federation: { id: 1, ...competition.federation },
                creator: { name: 'IND ficticio' },
                recipient: { name: 'Federación ficticia' },
                period_month: 10,
                period_year: 2026,
                issued_on: '2026-10-24',
                accepted_at: '2026-10-24T12:00:00Z',
                rendered_amount: null,
                rendered_month: null,
                rendered_year: null,
                concept: 'Asignación ficticia',
                events: [
                    {
                        id: 1,
                        from_status: null,
                        to_status: 'pending',
                        created_at: '2026-10-24T12:00:00Z',
                        user: { name: 'IND ficticio' },
                    },
                    {
                        id: 2,
                        from_status: 'pending',
                        to_status: 'accepted',
                        created_at: '2026-10-24T12:00:00Z',
                        user: { name: 'Federación ficticia' },
                    },
                    {
                        id: 3,
                        from_status: 'accepted',
                        to_status: 'cancelled',
                        created_at: '2026-10-24T12:00:00Z',
                        user: { name: 'IND ficticio' },
                    },
                ],
            },
            expenseFunding: {
                consumed: '30.00',
                available: '70.00',
                expenses: {
                    data: financialExpenses.map((expense) => ({
                        ...expense,
                        competition,
                    })),
                    links: [],
                },
                movements: { data: [], links: [] },
            },
            canAccept: false,
            canCancel: false,
        };
    } else if (u.pathname === '/budget/requests') {
        component = 'Budget/Requests/Index';
        props = {
            requests: paginated(record ? [record] : []),
            canViewAllocations: true,
        };
    } else {
        component = 'Budget/Requests/Show';
        props = {
            budgetRequest: record,
            canReview: record.status === 'pending',
            canViewAllocation: true,
            canViewActivity: true,
        };
    }
    if (['Budget/Index', 'Budget/Requests/Index'].includes(component)) {
        const states = component === 'Budget/Index' ? ['pending', 'accepted', 'cancelled'] : ['pending', 'approved', 'rejected'];
        props = {
            ...props,
            federations,
            defaultPeriod: { from: '2026-01-01', to: '2026-12-31' },
            filters: { q: '', federation_id: null, status: null, from: '2026-01-01', to: '2026-12-31' },
            summary: Object.fromEntries(['total', ...states].map((state) => [state, { count: 0, NIO: '0.00', USD: '0.00' }])),
        };
    }
    return {
        component,
        props: {
            ...shared,
            ...props,
            errors: {},
            auth: {
                ...shared.auth,
                permissions: { ...shared.auth.permissions, viewBudget: true },
            },
        },
        url: u.pathname + u.search,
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
        const context = await browser.newContext({
            viewport: { width: 1280, height: 900 },
        });
        const page = await context.newPage();
        page.setDefaultTimeout(10000);
        const runtimeErrors = [],
            writes = [];
        page.on('pageerror', (e) => {
            runtimeErrors.push(e.message);
            console.error('Browser runtime:', e.message);
        });
        const html = await (await context.request.get(origin)).text();
        assert(html.includes('data-page='));
        await page.route(origin + '/build/**', async (route) =>
            route.fulfill({ response: await route.fetch() }),
        );
        await page.route(origin + '/logo-ind.png', async (route) =>
            route.fulfill({ response: await route.fetch() }),
        );
        const handle = async (route) => {
            const req = route.request(),
                u = new URL(req.url());
            const inertia = (url) =>
                route.fulfill({
                    headers: { 'x-inertia': 'true' },
                    json: responsePage(url),
                });
            if (u.pathname === '/competitions/4/expenses')
                return route.fulfill({
                    json: {
                        expenses:
                            expenseScenario === 'empty'
                                ? paginated([])
                                : expenseScenario === 'financial'
                                  ? {
                                        ...paginated(
                                            u.searchParams.get('page') === '2'
                                                ? [financialExpenses[4]]
                                                : financialExpenses.slice(0, 4),
                                        ),
                                        total: 5,
                                        current_page: Number(
                                            u.searchParams.get('page') || 1,
                                        ),
                                        last_page: 2,
                                    }
                                  : paginated(expenses),
                        allocations: [],
                        totals:
                            expenseScenario === 'empty'
                                ? {}
                                : expenseScenario === 'financial'
                                  ? {
                                        planned_NIO: '100.00',
                                        executed_NIO: '150.00',
                                        executed_USD: '30.00',
                                    }
                                  : {
                                        planned_NIO: '150.00',
                                        planned_USD: '30.00',
                                    },
                        fundingTotals:
                            expenseScenario === 'financial'
                                ? { linked_USD: '30.00', pending_NIO: '150.00' }
                                : expenseScenario === 'empty'
                                  ? {}
                                  : { pending_NIO: '0.00' },
                        budgetRequestKey: `00000000-0000-4000-8000-${String(revision).padStart(12, '0')}`,
                        requestable,
                        budgetRequests: record ? [record] : [],
                    },
                });
            if (req.method() === 'POST') {
                const data = req.postDataJSON();
                writes.push({ path: u.pathname, data });
                if (u.pathname === '/competitions/4/expenses/budget-requests') {
                    record = {
                        id: 1,
                        competition_id: 4,
                        competition: {
                            ...competition,
                            federation: { name: 'Federación ficticia' },
                        },
                        currency: data.currency,
                        amount: '150.00',
                        notes: data.notes,
                        expenses: expenses.slice(0, 2),
                        status: 'pending',
                        requested_by: 1,
                        requester: { name: 'Usuario ficticio' },
                        created_at: '2026-10-24T12:00:00Z',
                        allocation: null,
                    };
                    requestable = groups.slice(1);
                    revision++;
                    return inertia(origin + '/competitions/4?tab=expenses');
                }
                if (u.pathname === '/budget') {
                    assert.equal(data.funding_request_id, '1');
                    assert.equal(data.amount, '4.10');
                    assert.equal(data.bank_account_id, '2');
                    record.status = 'approved';
                    record.allocation = {
                        id: 10,
                        reference: 'IND-FICTICIA',
                        status: 'pending',
                    };
                } else if (u.pathname.endsWith('/reject')) {
                    record.status = 'rejected';
                    record.review_notes = data.review_notes;
                } else throw new Error('Unexpected write ' + u.pathname);
                return inertia(origin + '/budget/requests/1');
            }
            if (req.headers()['x-inertia']) {
                if (req.headers()['x-inertia-partial-data'] === 'federations')
                    return route.fulfill({
                        headers: { 'x-inertia': 'true' },
                        json: {
                            ...responsePage(req.url()),
                            props: { federations },
                        },
                    });
                return inertia(req.url());
            }
            return route.fulfill({
                contentType: 'text/html',
                body: html.replace(
                    /data-page="[^"]*"/,
                    'data-page="' +
                        JSON.stringify(responsePage(req.url()))
                            .replace(/&/g, '&amp;')
                            .replace(/"/g, '&quot;')
                            .replace(/</g, '&lt;') +
                        '"',
                ),
            });
        };
        await page.route(origin + '/competitions/4**', handle);
        await page.route(origin + '/budget**', handle);
        await page.goto(origin + '/budget');
        await page
            .getByRole('link', { name: 'Nueva asignación', exact: true })
            .waitFor();
        await page.screenshot({
            path: path.join(output, 'allocation-actions-1280.png'),
            fullPage: true,
        });
        for (const [label, tone] of [
            ['Pendiente', 'warning'],
            ['Aceptado', 'success'],
            ['Cancelado', 'danger'],
        ]) {
            assert.equal(
                await page
                    .locator('[data-slot="badge"]')
                    .filter({ hasText: new RegExp('^' + label + '$') })
                    .getAttribute('data-variant'),
                tone,
            );
        }
        await page.goto(origin + '/competitions/4?tab=expenses');
        const requestButton = () =>
            page.getByRole('button', {
                name: 'Solicitar presupuesto',
                exact: true,
            });
        await requestButton().waitFor();
        for (const width of [375, 768, 1280]) {
            await page.setViewportSize({ width, height: 900 });
            await requestButton().click();
            const modal = page.getByRole('dialog');
            await modal.getByText('2 gastos · Total: 150.00 NIO').waitFor();
            assert(await modal.evaluate((e) => e.scrollWidth <= e.clientWidth));
            await page.screenshot({
                path: path.join(output, `request-${width}.png`),
            });
            await modal
                .getByRole('button', { name: 'Cancelar', exact: true })
                .click();
        }
        await requestButton().click();
        await page
            .getByRole('textbox', {
                name: 'Observaciones (opcional)',
                exact: true,
            })
            .fill('Fondos para la actividad ficticia');
        await page
            .getByRole('button', { name: 'Enviar solicitud', exact: true })
            .click();
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        await page
            .getByText('Pendiente de revisión IND', { exact: true })
            .waitFor();
        assert.equal(
            await page
                .getByText('Pendiente de revisión IND', { exact: true })
                .getAttribute('data-variant'),
            'warning',
        );
        assert.equal(writes[0].data.currency, 'NIO');
        assert.equal(writes[0].data.expected_amount, '150.00');
        await page
            .getByRole('link', { name: 'Ver solicitud', exact: true })
            .click();
        await page.getByText('Transporte previsto', { exact: true }).waitFor();
        await page
            .getByText('Alimentación prevista', { exact: true })
            .waitFor();
        assert.equal(
            await page.getByText('Hospedaje previsto', { exact: true }).count(),
            0,
        );
        for (const width of [375, 1536]) {
            await page.setViewportSize({ width, height: 900 });
            await page.screenshot({
                path: path.join(output, `request-detail-${width}.png`),
                fullPage: true,
            });
        }
        await page
            .getByRole('link', {
                name: 'Aprobar y generar asignación',
                exact: true,
            })
            .click();
        await page
            .getByRole('combobox', { name: 'Cuenta destino de la federación' })
            .click();
        await page.getByRole('option').first().waitFor();
        assert.equal(
            await page.getByRole('option').count(),
            2,
            'Accounts in both currencies are offered',
        );
        await page.getByRole('option').first().press('Enter');
        assert.equal(
            await page.getByLabel(/Monto asignado/).inputValue(),
            '150.00',
        );
        await page
            .getByRole('combobox', { name: 'Cuenta destino de la federación' })
            .click();
        await page
            .getByRole('option')
            .filter({ hasText: 'USD1234' })
            .press('Enter');
        assert.equal(
            await page.getByLabel(/Monto asignado/).inputValue(),
            '4.10',
        );
        await page.getByText(/Tipo de cambio: 1 USD = C\$ 36.6243/).waitFor();
        assert(await page.locator('#budget-federation').isDisabled());
        assert(await page.getByLabel(/Monto asignado/).isDisabled());
        await page
            .getByRole('button', {
                name: 'Aprobar y generar asignación',
                exact: true,
            })
            .click();
        await page
            .getByText('Asignación generada: IND-FICTICIA', { exact: true })
            .waitFor();
        await page
            .getByText('Pendiente de aceptación por la federación.', {
                exact: true,
            })
            .waitFor();
        assert.equal(
            await page
                .getByText('Aprobada', { exact: true })
                .getAttribute('data-variant'),
            'success',
        );
        assert.equal(
            await page
                .getByText('Pendiente de aceptación por la federación.', {
                    exact: true,
                })
                .getAttribute('data-variant'),
            'warning',
        );
        record.status = 'pending';
        record.allocation = null;
        await page.reload();
        await page
            .getByRole('button', { name: 'Rechazar solicitud', exact: true })
            .click();
        await page
            .getByRole('textbox', { name: 'Motivo del rechazo', exact: true })
            .fill('Corregir previsiones');
        await page
            .getByRole('button', { name: 'Confirmar rechazo', exact: true })
            .click();
        await page.getByText('Rechazada', { exact: true }).waitFor();
        assert.equal(
            await page
                .getByText('Rechazada', { exact: true })
                .getAttribute('data-variant'),
            'danger',
        );
        await page
            .getByRole('link', { name: 'Volver a solicitudes', exact: true })
            .click();
        await page
            .getByRole('link', { name: 'Ver solicitud', exact: true })
            .waitFor();
        for (const width of [375, 1536]) {
            await page.setViewportSize({ width, height: 900 });
            await page.screenshot({
                path: path.join(output, `request-list-${width}.png`),
                fullPage: true,
            });
        }
        await page.goto(origin + '/competitions/4?tab=expenses');
        await page
            .getByRole('button', { name: 'Añadir gasto', exact: true })
            .click();
        assert(await requestButton().isDisabled());
        assert(
            (
                await page
                    .getByRole('combobox', { name: 'Naturaleza', exact: true })
                    .last()
                    .innerText()
            ).includes('Presupuestado'),
        );
        page.once('dialog', (dialog) => dialog.accept());
        await page.reload();
        expenseScenario = 'financial';
        await page.reload();
        const overview = page.getByRole('group', {
            name: 'Resumen de gastos',
            exact: true,
        });
        await overview.waitFor();
        assert.equal(await overview.getByRole('group').count(), 4);
        for (const name of [
            'Presupuestado',
            'Ejecutado total',
            'Ejecutado vinculado',
            'Ejecutado pendiente',
        ]) {
            const card = overview.getByRole('group', { name, exact: true });
            assert.equal(
                await card
                    .locator('dt')
                    .allTextContents()
                    .then((values) => values.join(',')),
                'NIO,USD',
            );
        }
        assert.equal(
            await overview
                .getByRole('group', { name: 'Presupuestado', exact: true })
                .locator('dd')
                .last()
                .innerText(),
            '0.00',
        );
        const statusBadge = (name) =>
            page
                .locator('[data-slot="badge"]')
                .filter({ hasText: new RegExp('^' + name + '$') });
        assert.equal(
            await statusBadge('Pendiente de asignación').getAttribute(
                'data-variant',
            ),
            'warning',
        );
        assert.equal(
            await statusBadge('Presupuesto insuficiente').getAttribute(
                'data-variant',
            ),
            'danger',
        );
        assert.equal(
            await statusBadge('Vinculado').getAttribute('data-variant'),
            'success',
        );
        assert.equal(
            await statusBadge('Anulado').getAttribute('data-variant'),
            'danger',
        );
        const originalTotals = await overview.innerText();
        await page
            .getByRole('textbox', { name: 'Concepto', exact: true })
            .first()
            .fill('Borrador ficticio');
        assert.equal(
            await statusBadge('Cambios sin guardar').getAttribute(
                'data-variant',
            ),
            'warning',
        );
        assert.equal(
            await statusBadge('Pendiente de asignación').getAttribute(
                'data-variant',
            ),
            'warning',
        );
        await page
            .getByRole('button', { name: 'Descartar cambios', exact: true })
            .click();
        assert.equal(await statusBadge('Cambios sin guardar').count(), 0);
        assert.equal(
            await page
                .getByRole('textbox', { name: 'Concepto', exact: true })
                .first()
                .inputValue(),
            expenses[0].concept,
        );
        for (const theme of ['light', 'dark']) {
            await page.evaluate(
                (theme) =>
                    document.documentElement.classList.toggle(
                        'dark',
                        theme === 'dark',
                    ),
                theme,
            );
            const contrast = await page
                .locator(
                    '[data-slot="badge"][data-variant="warning"], [data-slot="badge"][data-variant="danger"], [data-slot="badge"][data-variant="success"]',
                )
                .evaluateAll((badges) => {
                    const context = document
                        .createElement('canvas')
                        .getContext('2d', { willReadFrequently: true });
                    const luminance = (color) => {
                        context.fillStyle = color;
                        context.fillRect(0, 0, 1, 1);
                        const rgb = [...context.getImageData(0, 0, 1, 1).data]
                            .slice(0, 3)
                            .map((v) => {
                                const c = v / 255;
                                return c <= 0.04045
                                    ? c / 12.92
                                    : ((c + 0.055) / 1.055) ** 2.4;
                            });
                        return (
                            rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
                        );
                    };
                    return badges.map((badge) => {
                        const style = getComputedStyle(badge);
                        const bg = luminance(style.backgroundColor),
                            fg = luminance(style.color);
                        return (
                            (Math.max(bg, fg) + 0.05) /
                            (Math.min(bg, fg) + 0.05)
                        );
                    });
                });
            assert(
                contrast.length >= 3 && contrast.every((ratio) => ratio >= 4.5),
                `${theme} badge contrast meets WCAG AA`,
            );
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                assert(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <=
                            window.innerWidth,
                    ),
                    'No page overflow',
                );
                await page.screenshot({
                    path: path.join(
                        output,
                        `expense-states-${theme}-${width}.png`,
                    ),
                    fullPage: true,
                });
            }
        }
        await page
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await page
            .getByText('5 registros · Página 2 de 2', { exact: true })
            .waitFor();
        assert.equal(await overview.innerText(), originalTotals);
        assert.equal(
            await statusBadge('Presupuestado').getAttribute('data-variant'),
            'outline',
        );
        expenseScenario = 'empty';
        await page.reload();
        await page
            .getByText(
                'No hay gastos. Añade las filas que necesites y guarda una sola vez.',
                { exact: true },
            )
            .waitFor();
        assert.equal(
            await page
                .getByRole('group', { name: 'Resumen de gastos', exact: true })
                .count(),
            0,
        );
        await page.goto(origin + '/budget/10?tab=history');
        await page
            .getByText('Historial del movimiento', { exact: true })
            .waitFor();
        for (const [label, tone] of [
            ['Pendiente', 'warning'],
            ['Aceptado', 'success'],
            ['Cancelado', 'danger'],
        ]) {
            const badges = page
                .locator('[data-slot="badge"]')
                .filter({ hasText: new RegExp('^' + label + '$') });
            assert((await badges.count()) > 0);
            for (const badge of await badges.all())
                assert.equal(await badge.getAttribute('data-variant'), tone);
        }
        await page.goto(origin + '/budget/10?tab=breakdown');
        await page
            .getByText('Presupuesto insuficiente', { exact: true })
            .waitFor();
        assert.equal(
            await statusBadge('Presupuesto insuficiente').getAttribute(
                'data-variant',
            ),
            'danger',
        );
        assert.equal(
            await statusBadge('Vinculado').getAttribute('data-variant'),
            'success',
        );
        expenseScenario = 'planned';
        console.log(
            'PASS: grouped currencies, zero totals, persisted states, drafts/discard, pagination totals, empty event, light/dark, mobile',
        );
        assert.deepEqual(runtimeErrors, []);
        console.log(
            'PASS: request, immutable detail, NIO/USD account selection and conversion, approval, rejection, dirty guard, default planned, 375/768/1280',
        );
        if (process.env.IND_CAPTURE_BONES) {
            const extract = fs.readFileSync(
                path.join(
                    root,
                    'node_modules/.pnpm',
                    fs
                        .readdirSync(path.join(root, 'node_modules/.pnpm'))
                        .find((name) => name.startsWith('boneyard-js@')),
                    'node_modules/boneyard-js/dist/extract.js',
                ),
                'utf8',
            );
            await page.route(origin + '/__test/boneyard-extract.js', (route) =>
                route.fulfill({
                    contentType: 'text/javascript',
                    body: extract,
                }),
            );
            await page.addInitScript(() => {
                window.__BONEYARD_BUILD = true;
            });
            record = null;
            requestable = groups;
            expenseScenario = 'planned';
            const captures = { breakpoints: {} };
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                await page.goto(origin + '/competitions/4?tab=expenses');
                await requestButton().waitFor();
                await page.evaluate(() => document.fonts.ready);
                const result = await page.evaluate(async () => {
                    const { snapshotBones } =
                        await import('/__test/boneyard-extract.js');
                    return snapshotBones(
                        document.querySelector(
                            '[data-boneyard="competition-expenses"]',
                        ),
                        'competition-expenses',
                    );
                });
                assert(result.bones.length && result.height);
                captures.breakpoints[width] = result;
            }
            fs.writeFileSync(
                path.join(output, 'competition-expenses.bones.json'),
                JSON.stringify(captures, null, 2) + '\n',
            );
            console.log('PASS: expenses Boneyard captures at 375/768/1280');
        }
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
