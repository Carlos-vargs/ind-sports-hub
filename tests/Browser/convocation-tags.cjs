// Real production components with synthetic Inertia props and intercepted writes.
// No production authentication, records, or session files are needed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output =
    process.env.IND_SCREENSHOT_DIR ||
    path.join(os.tmpdir(), 'ind-convocation-tags');
fs.mkdirSync(output, { recursive: true });
const shared = require('./competition-calendar.fixture.json');
const root = path.resolve(__dirname, '../..');
const tag = (id, name, has_results = false) => ({
    id,
    trial_id: id,
    name,
    category: 'Senior',
    modality: null,
    participation_kind: 'individual',
    has_results,
});
const trials = [tag(1, 'Arranque'), tag(2, 'Envión'), tag(3, 'Total', true)];
const trialData = trials.map((t) => ({
    ...t,
    category: { id: 1, name: t.category },
    entries_count: 1,
    results_count: +t.has_results,
}));
const teamTrial = {
    id: 10,
    name: 'Relevo',
    category: null,
    modality: null,
    participation_kind: 'team',
    entries_count: 0,
    results_count: 0,
};
const participant = (id, name, entries = []) => ({
    id,
    name,
    athlete_id: id,
    person_id: null,
    affiliation: null,
    role: 'Atleta',
    status: 'called',
    category: 'Senior',
    entries,
});
let participants = [
    participant(1, 'Alice Morales', [trials[0], trials[2]]),
    participant(2, 'Anderson Cano'),
];
const props = {
    ...shared,
    errors: {},
    competition: {
        id: 4,
        federation_id: 1,
        title: 'Competencia ficticia',
        federation: { name: 'Federación ficticia' },
        calendar_year: 2026,
        scheduled_on: '2026-10-24',
        ends_on: null,
        status: 'planned',
        activity_kind: 'competition',
        date_precision: 'exact',
        categories: [],
        types: [],
    },
    types: {},
    statuses: { planned: 'Planificada' },
    kinds: { competition: 'Competencia' },
    documents: [],
    canUpdate: true,
    canViewDocuments: false,
    canViewExpenses: false,
    canManageExpenses: false,
    categories: [],
    modalities: [],
    teams: [],
    linkedUsers: [],
    changes: [],
    participantCounts: { called: 2 },
    bulkSummary: null,
    bulkRequestKey: '00000000-0000-4000-8000-000000000001',
};
const pageData = (url, errors = {}) => ({
    component: 'Competitions/Show',
    props: {
        ...props,
        activeTab: new URL(url).searchParams.get('tab') || 'participants',
        errors,
    },
    url: new URL(url).pathname + new URL(url).search,
    version: null,
    clearHistory: false,
    encryptHistory: false,
});
const paginated = (data, current = 1, last = 1) => ({
    data,
    total: last === 1 ? data.length : 3,
    current_page: current,
    last_page: last,
});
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
        const runtimeErrors = [];
        const writes = [];
        let rejectSave = false;
        page.on('pageerror', (e) => runtimeErrors.push(e.message));
        const response = await context.request.get(origin);
        const template = await response.text();
        // Fulfilled fixture HTML needs assets fetched through the same context.
        await page.route(origin + '/logo-ind.png', async (route) =>
            route.fulfill({ response: await route.fetch() }),
        );
        await page.route(origin + '/build/**', async (route) => {
            const response = await route.fetch();
            await route.fulfill({ response });
        });
        page.on('console', (message) => {
            if (message.type() === 'error')
                console.error('browser:', message.text());
        });
        page.on('pageerror', (error) =>
            console.error('runtime:', error.message),
        );
        assert(
            template.includes('data-page='),
            'Application HTML must be available',
        );
        const documentHtml = (url) =>
            template.replace(
                /data-page="[^"]*"/,
                'data-page="' +
                    JSON.stringify(pageData(url))
                        .replace(/&/g, '&amp;')
                        .replace(/"/g, '&quot;')
                        .replace(/</g, '&lt;') +
                    '"',
            );
        await page.route(origin + '/competitions/4**', async (route) => {
            const req = route.request(),
                url = new URL(req.url()),
                suffix = url.pathname.slice('/competitions/4'.length);
            const json = (data) => route.fulfill({ json: data });
            if (suffix === '/participation/participants') {
                let rows =
                    url.searchParams.get('page') === '2'
                        ? [participant(5, 'Otra atleta')]
                        : participants;
                if (url.searchParams.get('q'))
                    rows = rows.filter((p) =>
                        p.name.includes(url.searchParams.get('q')),
                    );
                return json(
                    paginated(
                        rows,
                        Number(url.searchParams.get('page') || 1),
                        2,
                    ),
                );
            }
            if (suffix === '/participation/trials') {
                const data =
                    url.searchParams.get('kind') === 'individual'
                        ? trialData
                        : [teamTrial];
                return json(
                    paginated(
                        data.filter((t) =>
                            t.name.includes(url.searchParams.get('q') || ''),
                        ),
                    ),
                );
            }
            if (suffix === '/participation/trials/10')
                return json({ trial: teamTrial, entries: paginated([]) });
            if (suffix === '/participation/candidates')
                return json(
                    paginated([
                        {
                            id: 6,
                            name: 'Atleta disponible',
                            category: 'Junior',
                            category_id: null,
                            participant_id: null,
                            status: 'available',
                            trial_ids: [],
                        },
                    ]),
                );
            if (
                suffix === '/participants/1/trials' &&
                req.method() === 'PATCH'
            ) {
                const delta = req.postDataJSON();
                writes.push(delta);
                if (rejectSave)
                    return route.fulfill({
                        headers: { 'x-inertia': 'true' },
                        json: pageData(
                            origin + '/competitions/4?tab=participants',
                            {
                                remove_trial_ids:
                                    'Ya se registraron resultados. Actualiza e intenta nuevamente.',
                            },
                        ),
                    });
                participants[0].entries = participants[0].entries.filter(
                    (t) => !delta.remove_trial_ids.includes(t.trial_id),
                );
                for (const id of delta.add_trial_ids)
                    if (!participants[0].entries.some((t) => t.trial_id === id))
                        participants[0].entries.push(
                            trials.find((t) => t.trial_id === id),
                        );
                return route.fulfill({
                    headers: { 'x-inertia': 'true' },
                    json: pageData(origin + '/competitions/4?tab=participants'),
                });
            }
            if (req.method() === 'POST') {
                writes.push(req.postDataJSON());
                return route.fulfill({
                    headers: { 'x-inertia': 'true' },
                    json: pageData(
                        origin +
                            '/competitions/4?tab=' +
                            (suffix === '/entries'
                                ? 'results'
                                : 'participants'),
                    ),
                });
            }
            if (suffix === '') {
                if (req.headers()['x-inertia'])
                    return route.fulfill({
                        headers: { 'x-inertia': 'true' },
                        json: pageData(req.url()),
                    });
                return route.fulfill({
                    contentType: 'text/html',
                    body: documentHtml(req.url()),
                });
            }
            throw new Error(
                'Unmocked competition request: ' + req.method() + ' ' + suffix,
            );
        });
        await page.goto(origin + '/competitions/4?tab=participants');
        const alice = () =>
            page.getByRole('article', { name: 'Alice Morales', exact: true });
        await alice().waitFor();
        assert.equal(
            await alice()
                .getByRole('button', { name: 'Quitar Total de Alice Morales' })
                .count(),
            0,
        );
        await alice()
            .getByRole('button', { name: 'Agregar prueba a Alice Morales' })
            .click();
        await page.getByRole('checkbox', { name: 'Envión · Senior' }).check();
        await page.keyboard.press('Escape');
        await alice()
            .getByRole('button', { name: 'Guardar pruebas' })
            .waitFor();
        // Page changes retain the athlete's draft.
        await page
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await page.getByRole('article', { name: 'Otra atleta' }).waitFor();
        await page
            .getByRole('button', { name: 'Anterior', exact: true })
            .click();
        await alice()
            .getByRole('button', { name: 'Guardar pruebas' })
            .waitFor();
        // Leaving the section requires explicitly discarding pending edits.
        page.once('dialog', (dialog) => dialog.dismiss());
        await page
            .getByRole('tab', { name: 'Pruebas y resultados', exact: true })
            .click();
        assert(new URL(page.url()).searchParams.get('tab') === 'participants');
        await alice().getByRole('button', { name: 'Guardar pruebas' }).click();
        await alice()
            .getByRole('button', { name: 'Guardar pruebas' })
            .waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1), {
            add_trial_ids: [2],
            remove_trial_ids: [],
        });
        await page.reload();
        await alice()
            .getByRole('button', { name: 'Quitar Envión de Alice Morales' })
            .waitFor();
        await alice()
            .getByRole('button', { name: 'Quitar Envión de Alice Morales' })
            .click();
        await alice()
            .getByRole('button', { name: 'Cancelar', exact: true })
            .click();
        await alice()
            .getByRole('button', { name: 'Quitar Envión de Alice Morales' })
            .waitFor();
        rejectSave = true;
        await alice()
            .getByRole('button', { name: 'Quitar Arranque de Alice Morales' })
            .click();
        await alice().getByRole('button', { name: 'Guardar pruebas' }).click();
        await page
            .getByText(
                'Ya se registraron resultados. Actualiza e intenta nuevamente.',
            )
            .waitFor();
        assert(
            await alice()
                .getByRole('button', { name: 'Guardar pruebas' })
                .isVisible(),
        );
        rejectSave = false;
        await alice().getByRole('button', { name: 'Guardar pruebas' }).click();
        await alice()
            .getByRole('button', { name: 'Guardar pruebas' })
            .waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1), {
            add_trial_ids: [],
            remove_trial_ids: [1],
        });
        await page
            .getByRole('button', { name: 'Convocar atletas', exact: true })
            .click();
        const modal = page.getByRole('dialog');
        await modal
            .getByRole('button', { name: 'Seleccionar a Atleta disponible' })
            .click();
        assert.equal(
            await modal
                .getByRole('button', { name: 'Continuar', exact: true })
                .count(),
            0,
        );
        await modal
            .getByRole('button', { name: 'Guardar convocatoria' })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1).assignments, []);
        assert.deepEqual(writes.at(-1).teams, []);
        await page
            .getByRole('tab', { name: 'Pruebas y resultados', exact: true })
            .click();
        await page.getByRole('button', { name: 'Ver participaciones' }).click();
        await page
            .getByRole('button', { name: 'Inscribir equipo', exact: true })
            .click();
        await page
            .getByRole('textbox', { name: 'Nombre de la participación' })
            .fill('Equipo ficticio');
        await page.getByRole('checkbox', { name: 'Alice Morales' }).check();
        await page
            .getByRole('button', { name: 'Inscribir equipo', exact: true })
            .click();
        assert.equal(writes.at(-1).name, 'Equipo ficticio');
        assert.deepEqual(writes.at(-1).participant_ids, [1]);
        await page
            .getByRole('heading', {
                name: 'Participaciones de la prueba',
                exact: true,
            })
            .waitFor();
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        await page
            .getByRole('tab', { name: 'Convocatoria', exact: true })
            .click();
        for (const width of [375, 768, 1280]) {
            await page.setViewportSize({ width, height: 900 });
            await alice().waitFor();
            assert(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
            );
            await alice()
                .getByRole('button', { name: 'Agregar prueba a Alice Morales' })
                .click();
            await page.getByLabel('Buscar prueba', { exact: true }).fill('Env');
            await page
                .getByRole('checkbox', { name: 'Envión · Senior' })
                .waitFor();
            await page.waitForFunction(
                () =>
                    document.querySelectorAll(
                        '[aria-label^="Elegir pruebas"] [role="checkbox"]',
                    ).length === 1,
            );
            await page.screenshot({
                path: path.join(output, `tags-${width}.png`),
            });
            await page.keyboard.press('Escape');
        }
        // Space and Escape work with the actual Radix controls.
        await alice()
            .getByRole('button', { name: 'Agregar prueba a Alice Morales' })
            .click();
        await page
            .getByLabel('Buscar prueba', { exact: true })
            .fill('Arranque');
        const keyboardChoice = page.getByRole('checkbox', {
            name: 'Arranque · Senior',
        });
        await keyboardChoice.focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Escape');
        await alice()
            .getByRole('button', { name: 'Cancelar', exact: true })
            .click();
        props.canUpdate = false;
        await page.reload();
        await alice().waitFor();
        assert.equal(await alice().getByRole('button').count(), 0);
        props.canUpdate = true;
        assert.deepEqual(runtimeErrors, []);
        console.log(
            'PASS: tags, drafts, pagination, navigation guard, save, cancel, errors, call, teams, responsive widths',
        );
        // Official Boneyard DOM capture of the real changed panel, without hand-drawn bones.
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
            participants = Array.from({ length: 6 }, (_, i) =>
                participant(9000 + i, `Atleta de demostración ${i + 1}`, [
                    tag(9100, 'Prueba ficticia 1', i === 0),
                ]),
            );
            await page.addInitScript(() => {
                window.__BONEYARD_BUILD = true;
            });
            const captures = { breakpoints: {} };
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                await page.goto(origin + '/competitions/4?tab=participants');
                await page
                    .getByRole('article', {
                        name: 'Atleta de demostración 1',
                        exact: true,
                    })
                    .waitFor();
                await page.evaluate(() => document.fonts.ready);
                const result = await page.evaluate(async () => {
                    const { snapshotBones } =
                        await import('/__test/boneyard-extract.js');
                    return snapshotBones(
                        document.querySelector(
                            '[data-boneyard="competition-participants"]',
                        ),
                        'competition-participants',
                    );
                });
                assert(result.bones.length && result.height);
                captures.breakpoints[width] = result;
            }
            fs.writeFileSync(
                path.join(output, 'competition-participants.bones.json'),
                JSON.stringify(captures, null, 2) + '\n',
            );
            console.log('PASS: Boneyard captures at 375, 768, 1280');
        }
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
