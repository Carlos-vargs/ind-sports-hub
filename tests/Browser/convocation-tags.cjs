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
const trials = [
    tag(
        1,
        'Arranque con una denominación de prueba suficientemente larga para comprobar el truncado sin ampliar la fila',
    ),
    tag(2, 'Envión'),
    tag(3, 'Total', true),
];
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
    discipline: 'Halterofilia',
    entries,
});
let participants = [
    participant(1, 'Atleta Ficticia', [trials[0], trials[2]]),
    participant(2, 'Atleta Ficticio'),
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
        let blockResultDelete = false;
        let rejectSave = false;
        let failNextSave = false;
        let trialReads = 0;
        let failParticipantReads = false;
        let holdNextWrite = false;
        let releaseWrite;
        let signalHeldWrite;
        const heldWrite = new Promise((resolve) => {
            signalHeldWrite = resolve;
        });
        let rejectResult = false;
        const results = {};
        const result = (id, entry) => ({
            id,
            competition_entry_id: entry,
            phase: 'Final',
            attempt: null,
            position: null,
            mark: '80',
            unit: 'kg',
            score: null,
            opponent_score: null,
            opponent: null,
            opponent_representation: null,
            outcome: null,
            is_final: false,
            medal: null,
            recognized_participant_id: null,
            notes: null,
        });
        results[3] = [result(30, 3)];
        let nextResultId = 100;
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
            if (suffix === '/participants/1/worksheet') {
                const entryData = (entry) => ({
                    ...entry,
                    entry_name:
                        entry.participation_kind === 'team'
                            ? 'Equipo ficticio'
                            : 'Atleta Ficticia',
                    members: [{ id: 1, name: 'Atleta Ficticia' }],
                });
                const deletionMetadata = (result) => ({
                    can_delete_result: !(blockResultDelete && result.id === 30),
                    delete_block_reason:
                        blockResultDelete && result.id === 30
                            ? 'No tienes permiso para actualizar esta competencia.'
                            : null,

                });
                if (req.method() === 'GET') {
                    const entries = participants[0].entries.map(entryData);
                    const all = entries.flatMap((entry) =>
                        results[entry.id]?.length
                            ? results[entry.id].map((result) => ({
                                  key: `result_${result.id}`,
                                  entry,
                                  result,
                                  ...deletionMetadata(result),
                              }))
                            : [
                                  {
                                      key: `entry_${entry.id}`,
                                      entry,
                                      result: null,
                                  },
                              ],
                    );
                    const current = Number(url.searchParams.get('page') || 1);
                    return json({
                        ...paginated(
                            current === 2
                                ? [
                                      {
                                          ...deletionMetadata(result(40, 3)),
                                          key: 'result_40',
                                          entry: entryData(
                                              participants[0].entries.find(
                                                  (e) => e.id === 3,
                                              ),
                                          ),
                                          result: {
                                              ...result(40, 3),
                                              phase: 'Serie 2',
                                          },
                                      },
                                  ]
                                : all,
                            current,
                            2,
                        ),
                        entries,
                    });
                }
                const payload = req.postDataJSON();
                writes.push(payload);
                if (holdNextWrite) {
                    holdNextWrite = false;
                    await new Promise((resolve) => {
                        releaseWrite = resolve;
                        signalHeldWrite();
                    });
                }
                if (failNextSave) {
                    failNextSave = false;
                    return route.fulfill({
                        status: 503,
                        contentType: 'text/plain',
                        body: 'Servicio temporalmente no disponible',
                    });
                }
                if (rejectSave)
                    return route.fulfill({
                        headers: { 'x-inertia': 'true' },
                        json: pageData(
                            origin + '/competitions/4?tab=participants',
                            {
                                'rows.trial_2.unit':
                                    'Revisa la unidad de esta fila.',
                            },
                        ),
                    });
                for (const [entryId, values] of Object.entries(results)) {
                    results[entryId] = values.filter(
                        (result) =>
                            !(payload.delete_result_ids || []).includes(
                                result.id,
                            ),
                    );
                    const entry = participants[0].entries.find(
                        (entry) => entry.id === Number(entryId),
                    );
                    if (entry) entry.has_results = results[entryId].length > 0;
                }
                participants[0].entries = participants[0].entries.filter(
                    (entry) =>
                        !payload.remove_trial_ids.includes(entry.trial_id),
                );
                for (const id of payload.add_trial_ids)
                    if (
                        !participants[0].entries.some(
                            (entry) => entry.trial_id === id,
                        )
                    )
                        participants[0].entries.push(
                            trials.find((entry) => entry.trial_id === id) ??
                                tag(id, 'Otra prueba'),
                        );
                for (const row of Object.values(payload.rows)) {
                    const entry = participants[0].entries.find((entry) =>
                        row.entry_id
                            ? entry.id === row.entry_id
                            : entry.trial_id === row.trial_id,
                    );
                    const value = {
                        ...result(row.id ?? nextResultId++, entry.id),
                        ...row,
                        id: row.id ?? nextResultId - 1,
                        competition_entry_id: entry.id,
                    };
                    results[entry.id] = [
                        ...(results[entry.id] || []).filter(
                            (result) => result.id !== value.id,
                        ),
                        value,
                    ];
                    entry.has_results = true;
                }
                return route.fulfill({
                    headers: { 'x-inertia': 'true' },
                    json: pageData(origin + '/competitions/4?tab=participants'),
                });
            }
            if (suffix === '/participation/participants') {
                if (failParticipantReads)
                    return route.fulfill({
                        status: 503,
                        json: {
                            message: 'No se pudo actualizar la convocatoria.',
                        },
                    });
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
                trialReads++;
                const q = url.searchParams.get('q') || '';
                const current = Number(url.searchParams.get('page') || 1);
                if (url.searchParams.get('kind') !== 'individual')
                    return json(paginated([teamTrial]));
                return json(
                    paginated(
                        q
                            ? trialData.filter((t) => t.name.includes(q))
                            : current === 2
                              ? [
                                    {
                                        ...trialData[0],
                                        id: 4,
                                        name: 'Otra prueba',
                                    },
                                ]
                              : trialData,
                        current,
                        q ? 1 : 2,
                    ),
                );
            }
            if (suffix.startsWith('/participation/entries/')) {
                const id = Number(suffix.split('/').at(-1));
                return json({
                    entry: {
                        id,
                        name: id === 10 ? 'Equipo ficticio' : 'Atleta Ficticia',
                        competition_trial_id: id,
                        members: [
                            {
                                competition_participant_id: 1,
                                name: 'Atleta Ficticia',
                            },
                        ],
                    },
                    results: paginated(results[id] || []),
                });
            }
            if (suffix === '/participation/people')
                return json(
                    paginated([
                        {
                            id: 20,
                            name: 'Entrenadora ficticia',
                            role: 'Entrenadora',
                            affiliation: 'Federación ficticia',
                        },
                    ]),
                );
            if (
                suffix.startsWith('/results') &&
                ['POST', 'PATCH'].includes(req.method())
            ) {
                const payload = req.postDataJSON();
                writes.push(payload);
                if (rejectResult)
                    return route.fulfill({
                        headers: { 'x-inertia': 'true' },
                        json: pageData(
                            origin + '/competitions/4?tab=participants',
                            { phase: 'La fase es obligatoria.' },
                        ),
                    });
                const id = Number(payload.competition_entry_id);
                const value = { ...result(100, id), ...payload };
                results[id] = [value];
                for (const participant of participants)
                    for (const entry of participant.entries)
                        if (entry.id === id) entry.has_results = true;
                return route.fulfill({
                    headers: { 'x-inertia': 'true' },
                    json: pageData(origin + '/competitions/4?tab=participants'),
                });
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
                if (holdNextWrite) {
                    holdNextWrite = false;
                    await new Promise((resolve) => {
                        releaseWrite = resolve;
                        signalHeldWrite();
                    });
                }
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
        const athlete = () =>
            page.getByRole('article', { name: 'Atleta Ficticia', exact: true });
        await athlete().waitFor();
        const openTrials = async () => {
            await athlete()
                .getByRole('button', { name: 'Acciones de Atleta Ficticia' })
                .click();
            await page
                .getByRole('menuitem', { name: 'Pruebas', exact: true })
                .click();
            await page
                .getByRole('heading', {
                    name: 'Pruebas de Atleta Ficticia',
                    exact: true,
                })
                .waitFor();
        };
        assert(
            await athlete().getByText('Pruebas: 2', { exact: true }).isVisible(),
        );
        assert(
            await athlete()
                .getByText('Halterofilia', { exact: true })
                .isVisible(),
        );
        const modal = page.getByRole('dialog');
        const table = page.getByRole('table', {
            name: 'Hoja de resultados del atleta',
        });
        const selector = page.getByRole('region', {
            name: 'Selector de pruebas',
            exact: true,
        });
        const row = (key) => table.locator(`[data-row-key="${key}"]`);
        const input = (key, label) =>
            row(key).getByRole('textbox', { name: new RegExp(`^${label}`) });
        const openSelect = async () => {
            await page
                .getByRole('combobox', {
                    name: 'Inscribir en pruebas',
                    exact: true,
                })
                .click();
            await selector
                .getByRole('textbox', { name: 'Buscar prueba', exact: true })
                .waitFor();
        };
        const option = (text) =>
            selector.getByRole('option').filter({ hasText: text });
        await openTrials();
        await table.waitFor();
        assert.equal(trialReads, 0);
        const initialActions = row('entry_1')
            .locator('td')
            .last()
            .getByRole('button');
        assert.equal(await initialActions.count(), 3);
        assert(
            await initialActions.evaluateAll((buttons) =>
                buttons.every(
                    (button) =>
                        !button.textContent.trim() &&
                        button.querySelector('svg'),
                ),
            ),
        );
        const actionBoxes = await initialActions.evaluateAll((buttons) =>
            buttons.map((button) => {
                const rect = button.getBoundingClientRect();
                return { x: rect.x, y: rect.y, width: rect.width };
            }),
        );
        assert(
            actionBoxes.every((box) => Math.abs(box.y - actionBoxes[0].y) < 1),
        );
        assert(
            (await row('entry_1').boundingBox()).height <= 40,
            'A standard row stays compact even with a long trial name',
        );
        assert.equal(
            await input('entry_1', 'Fase').evaluate(
                (el) => getComputedStyle(el).height,
            ),
            '28px',
        );
        assert.equal(
            await row('entry_1')
                .locator('td')
                .nth(1)
                .evaluate((el) => getComputedStyle(el).paddingLeft),
            '4px',
        );
        const fullTrialName = trials[0].name + ' · Senior';
        await row('entry_1').getByText(fullTrialName, { exact: true }).hover();
        await page
            .getByRole('tooltip')
            .getByText(fullTrialName, { exact: true })
            .waitFor();
        await page.mouse.move(0, 0);
        await page.getByRole('tooltip').waitFor({ state: 'detached' });
        await row('entry_1')
            .getByRole('button', { name: 'Detalles', exact: true })
            .hover();
        await page
            .getByRole('tooltip')
            .getByText('Detalles', { exact: true })
            .waitFor();
        await page.mouse.move(0, 0);
        await page.getByRole('tooltip').waitFor({ state: 'detached' });
        await row('entry_1')
            .getByRole('button', { name: 'Detalles', exact: true })
            .focus();
        await page
            .getByRole('tooltip')
            .getByText('Detalles', { exact: true })
            .waitFor();
        await row('entry_1')
            .getByRole('button', { name: 'Detalles', exact: true })
            .click();
        assert.equal(
            await row('entry_1')
                .getByRole('button', { name: 'Ocultar detalles', exact: true })
                .getAttribute('aria-expanded'),
            'true',
        );
        await page
            .getByRole('textbox', {
                name: 'Observaciones (opcional)',
                exact: true,
            })
            .waitFor();
        const observations = page.getByRole('textbox', {
            name: 'Observaciones (opcional)',
            exact: true,
        });
        assert.equal(await observations.getAttribute('rows'), '2');
        assert(
            (await observations.boundingBox()).height <= 64,
            'Observations starts compact',
        );
        assert(
            await observations.evaluate(
                (el) => getComputedStyle(el).resize !== 'none',
            ),
            'Observations remains resizable',
        );
        const originalNotes = await observations.inputValue();
        const longNotes =
            'Observación extensa para verificar que el borrador conserva el texto. '.repeat(
                30,
            );
        await observations.fill(longNotes);
        await row('entry_1')
            .getByRole('button', { name: 'Ocultar detalles', exact: true })
            .click();
        await row('entry_1')
            .getByRole('button', { name: 'Detalles', exact: true })
            .click();
        assert.equal(await observations.inputValue(), longNotes);
        await observations.fill(originalNotes);
        await page.mouse.move(0, 0);
        await page.waitForFunction(
            () =>
                !document
                    .getAnimations()
                    .some(
                        (animation) =>
                            animation.playState === 'running' &&
                            animation.effect?.getTiming().iterations !==
                                Infinity,
                    ),
        );
        await page.screenshot({
            path: path.join(output, 'worksheet-details-icons-1280.png'),
        });
        await row('entry_1')
            .getByRole('button', { name: 'Ocultar detalles', exact: true })
            .click();
        await page.mouse.move(0, 0);
        await page.waitForFunction(
            () =>
                !document
                    .getAnimations()
                    .some(
                        (animation) =>
                            animation.playState === 'running' &&
                            animation.effect?.getTiming().iterations !==
                                Infinity,
                    ),
        );
        await page.screenshot({
            path: path.join(output, 'worksheet-compact-actions-1280.png'),
        });
        await openSelect();
        await option('Envión · Senior').click();
        assert.equal(
            await option('Envión · Senior').getAttribute('aria-selected'),
            'true',
        );
        assert(await option('Total · Senior').isDisabled());
        assert.equal(writes.length, 0);
        await selector
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await option('Otra prueba').waitFor();
        await selector
            .getByRole('button', { name: 'Anterior', exact: true })
            .click();
        await option('Envión · Senior').waitFor();
        await page.keyboard.press('Escape');
        await selector.waitFor({ state: 'detached' });
        await input('trial_2', 'Fase').fill('Final');
        const validationAlert = page.locator(
            '[data-result-notification][data-state="open"]',
        );
        const saveWorksheet = () =>
            modal
                .getByRole('button', { name: 'Guardar cambios', exact: true })
                .click();
        for (const field of ['Intento', 'Posición', 'Marca']) {
            await input('trial_2', field).fill('texto');
            assert.equal(
                await input('trial_2', field).inputValue(),
                '',
                'Reject pasted letters',
            );
            await input('trial_2', field).fill('-1');
            assert.equal(
                await input('trial_2', field).inputValue(),
                '',
                'Reject negative input',
            );
        }
        await input('trial_2', 'Intento').fill('0');
        await input('trial_2', 'Posición').fill('0');
        await input('trial_2', 'Marca').fill('12.');
        await input('trial_2', 'Marca').press('Tab');
        assert.equal(
            await validationAlert.count(),
            0,
            'Blur errors do not trigger notifications',
        );
        const tableTopBeforeNotice = await table.evaluate(
            (element) => element.getBoundingClientRect().top,
        );
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await validationAlert.waitFor();
        assert.equal(writes.length, 0, 'Invalid drafts must not submit');
        assert(
            (await validationAlert.textContent()).includes(
                'Revisa los campos señalados.',
            ),
        );
        assert.equal(await validationAlert.count(), 1);
        assert.equal(
            await modal.getByRole('alert').count(),
            0,
            'No inline summary remains',
        );
        assert.equal(
            await table.evaluate(
                (element) => element.getBoundingClientRect().top,
            ),
            tableTopBeforeNotice,
            'Notification does not move the table',
        );
        assert(!(await validationAlert.textContent()).includes('rows.'));
        assert.equal(
            await modal
                .getByRole('button', { name: 'Guardar cambios', exact: true })
                .evaluate((element) => element === document.activeElement),
            true,
            'Notification does not steal focus',
        );
        await validationAlert.hover();
        await page.waitForTimeout(6300);
        assert(await validationAlert.isVisible(), 'Hover pauses timeout');
        await page.keyboard.press('F8');
        await page.keyboard.press('Tab');
        await page.keyboard.press('Tab');
        assert.equal(
            await validationAlert
                .getByRole('button', { name: 'Cerrar notificación' })
                .evaluate((element) => element === document.activeElement),
            true,
            'F8 and Tab reach notification close button',
        );
        await page.mouse.move(0, 0);
        await page.waitForTimeout(6300);
        assert(
            await validationAlert.isVisible(),
            'Keyboard focus pauses timeout',
        );
        await validationAlert
            .getByRole('button', { name: 'Cerrar notificación' })
            .click();
        await validationAlert.waitFor({ state: 'detached' });
        assert(
            await modal.isVisible(),
            'Closing notification preserves modal and draft',
        );
        assert.equal(await input('trial_2', 'Marca').inputValue(), '12.');
        await saveWorksheet();
        await validationAlert.waitFor();
        await page.waitForTimeout(4000);
        await saveWorksheet();
        assert.equal(
            await validationAlert.count(),
            1,
            'Repeated failures replace the notification',
        );
        await page.waitForTimeout(3000);
        assert(
            await validationAlert.isVisible(),
            'Repeated failure resets six-second timer',
        );
        await validationAlert.waitFor({ state: 'detached', timeout: 5000 });
        assert(await modal.isVisible());
        assert.equal(
            await input('trial_2', 'Posición').getAttribute('aria-invalid'),
            'true',
            'Field errors persist after timeout',
        );

        for (const dark of [false, true]) {
            await page.evaluate(
                (value) =>
                    document.documentElement.classList.toggle('dark', value),
                dark,
            );
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                await saveWorksheet();
                await validationAlert.waitFor();
                await page.waitForFunction(
                    () =>
                        !document
                            .getAnimations()
                            .some(
                                (animation) =>
                                    animation.playState === 'running' &&
                                    animation.effect?.getTiming().iterations !==
                                        Infinity,
                            ),
                );
                const notificationBounds = await validationAlert.boundingBox();
                assert(
                    notificationBounds.y >= 15 && notificationBounds.y <= 17,
                    'Notification is at screen top',
                );
                assert(
                    Math.abs(
                        width -
                            notificationBounds.x -
                            notificationBounds.width -
                            16,
                    ) <= 1,
                    'Notification is at screen right',
                );
                const fits = await validationAlert.evaluate(
                    (element) =>
                        element.scrollWidth <= element.clientWidth &&
                        document.documentElement.scrollWidth <=
                            window.innerWidth,
                );
                assert(fits, `Validation alert fits at ${width}, dark=${dark}`);
                const cellErrorsFit = await row('trial_2')
                    .locator('td p')
                    .evaluateAll((elements) =>
                        elements.every(
                            (element) =>
                                element.scrollWidth <= element.clientWidth,
                        ),
                    );
                assert(cellErrorsFit, 'Field errors wrap within their cells');
                await page.screenshot({
                    path: path.join(
                        output,
                        `worksheet-validation-${dark ? 'dark' : 'light'}-${width}.png`,
                    ),
                });
            }
        }
        await page.evaluate(() =>
            document.documentElement.classList.remove('dark'),
        );
        await input('trial_2', 'Intento').fill('1');
        assert.equal(
            await input('trial_2', 'Intento').getAttribute('aria-invalid'),
            'false',
        );
        assert.equal(
            await input('trial_2', 'Posición').getAttribute('aria-invalid'),
            'true',
            'Keep errors in other fields',
        );
        await input('trial_2', 'Posición').fill('1');
        await input('trial_2', 'Marca').fill('12345678901234.1234');
        assert.equal(
            await input('trial_2', 'Marca').inputValue(),
            '12345678901234.1234',
        );
        await input('trial_2', 'Marca').fill('123456789012345.1234');
        assert.equal(
            await input('trial_2', 'Marca').inputValue(),
            '12345678901234.1234',
        );
        await input('trial_2', 'Marca').fill('12.12345');
        assert.equal(
            await input('trial_2', 'Marca').inputValue(),
            '12345678901234.1234',
        );
        await input('trial_2', 'Marca').fill('85');
        await input('trial_2', 'Unidad').focus();
        await page.keyboard.press('Tab');
        assert.equal(
            await input('trial_2', 'Unidad').getAttribute('aria-invalid'),
            'true',
        );
        await input('trial_2', 'Unidad').fill('kg');
        await input('trial_2', 'Fase').fill('');
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        assert.equal(writes.length, 0, 'Missing phase must not submit');
        await input('trial_2', 'Fase').fill('a'.repeat(256));
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await row('trial_2')
            .getByText(/Fase admite hasta 255 caracteres/)
            .waitFor();
        assert.equal(writes.length, 0, 'Overlong phase must not submit');
        await input('trial_2', 'Fase').fill('Final');
        await input('trial_2', 'Intento').fill('');
        await input('trial_2', 'Posición').fill('');
        await input('trial_2', 'Unidad').fill('kg');
        await input('entry_1', 'Fase').fill('Semifinal');
        // Both pagination and deselection preserve edited rows without a write.
        await modal
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await row('result_40').waitFor();
        assert.equal(await input('trial_2', 'Marca').inputValue(), '85');
        assert.equal(await input('entry_1', 'Fase').inputValue(), 'Semifinal');
        await openSelect();
        await option('Envión · Senior').click();
        await page.keyboard.press('Escape');
        await row('trial_2').waitFor({ state: 'detached' });
        await openSelect();
        await option('Envión · Senior').click();
        await page.keyboard.press('Escape');
        await row('trial_2').waitFor();
        assert.equal(await input('trial_2', 'Marca').inputValue(), '85');
        await modal
            .getByRole('button', { name: 'Anterior', exact: true })
            .click();
        await row('result_30').waitFor();
        await modal
            .getByRole('button', { name: 'Agregar resultado', exact: true })
            .click();
        const extra = table.locator('[data-row-key^="new_"]');
        await extra.getByRole('combobox', { name: /^Prueba/ }).click();
        await page
            .getByRole('option', { name: 'Envión · Senior', exact: true })
            .click();
        await extra.getByRole('textbox', { name: /^Fase/ }).fill('Final');
        await extra.getByRole('textbox', { name: /^Intento/ }).fill('2');
        await extra.getByRole('textbox', { name: /^Marca/ }).fill('90');
        await extra.getByRole('textbox', { name: /^Unidad/ }).fill('kg');
        await modal
            .getByRole('button', { name: 'Agregar resultado', exact: true })
            .click();
        await table
            .locator('[data-row-key^="new_"]')
            .last()
            .getByRole('button', { name: 'Quitar fila', exact: true })
            .click();
        assert.equal(await table.locator('[data-row-key^="new_"]').count(), 1);
        assert.equal(writes.length, 0, 'Selecting and typing never writes');
        page.once('dialog', (dialog) => dialog.dismiss());
        await modal
            .getByRole('button', { name: 'Cerrar', exact: true })
            .first()
            .click();
        assert(await modal.isVisible());
        rejectSave = true;
        holdNextWrite = true;
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await heldWrite;
        assert(await input('trial_2', 'Fase').isDisabled());
        assert(
            await modal
                .getByRole('button', { name: 'Guardando…', exact: true })
                .isDisabled(),
        );
        releaseWrite();
        await row('trial_2')
            .getByText('Revisa la unidad de esta fila.', { exact: true })
            .waitFor();
        assert.equal(participants[0].entries.length, 2);
        assert.equal(await input('trial_2', 'Marca').inputValue(), '85');
        assert.equal(
            await extra.getByRole('textbox', { name: /^Marca/ }).inputValue(),
            '90',
        );
        assert.deepEqual(writes.at(-1).add_trial_ids, [2]);
        assert.equal(Object.keys(writes.at(-1).rows).length, 3);
        const rejectedKey = writes.at(-1).request_key;
        await validationAlert.waitFor();
        assert(
            (await validationAlert.textContent()).includes(
                'Revisa los campos señalados.',
            ),
        );
        await page.waitForFunction(
            () =>
                !document
                    .getAnimations()
                    .some(
                        (animation) =>
                            animation.playState === 'running' &&
                            animation.effect?.getTiming().iterations !==
                                Infinity,
                    ),
        );
        await page.screenshot({
            path: path.join(output, 'worksheet-validation-errors-1280.png'),
        });
        rejectSave = false;
        failNextSave = true;
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await validationAlert
            .getByText(/No se pudo confirmar el guardado/)
            .waitFor();
        assert.equal(await input('trial_2', 'Marca').inputValue(), '85');
        assert.equal(writes.at(-1).request_key, rejectedKey);
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.equal(
            writes.at(-1).request_key,
            rejectedKey,
            'Retry the same payload with the same key',
        );
        await athlete().getByText('Pruebas: 3', { exact: true }).waitFor();
        await openTrials();
        await row('result_30').waitFor();
        assert.equal(await input('result_30', 'Marca').inputValue(), '80');
        await input('result_30', 'Marca').fill('100');
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(Object.keys(writes.at(-1).rows), ['result_30']);
        assert.deepEqual(writes.at(-1).add_trial_ids, []);
        // Persisted rows support cancel, pending deletion, undo, pagination and discard protection.
        await openTrials();
        await row('result_30').waitFor();
        for (const [field, value] of Object.entries({
            Fase: 'Fase',
            Intento: 'Intento',
            Marca: 'Marca',
            Unidad: 'Unidad',
            Posición: 'Posición',
        }))
            assert.equal(
                await input('result_30', field).getAttribute('placeholder'),
                value,
            );
        await input('result_30', 'Fase').fill('');
        const deletionConfirmation = page.getByRole('alertdialog', {
            name: 'Eliminar resultado',
            exact: true,
        });
        const showDelete = async (key) => {
            await row(key)
                .getByRole('button', {
                    name: 'Eliminar resultado',
                    exact: true,
                })
                .click();
            await deletionConfirmation.waitFor();
        };
        await showDelete('result_30');
        assert(!(await deletionConfirmation.textContent()).includes('declaraciones históricas'));
        await page.waitForFunction(
            () => document.activeElement?.textContent === 'Cancelar',
        );
        for (const dark of [false, true]) {
            await page.evaluate(
                (value) =>
                    document.documentElement.classList.toggle('dark', value),
                dark,
            );
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                assert(
                    await deletionConfirmation.evaluate(
                        (element) =>
                            element.scrollWidth <= element.clientWidth &&
                            element.getBoundingClientRect().width <=
                                window.innerWidth,
                    ),
                    'Confirmation fits viewport',
                );
            }
        }
        await page.evaluate(() =>
            document.documentElement.classList.remove('dark'),
        );
        await page.mouse.click(5, 5);
        assert(
            await deletionConfirmation.isVisible(),
            'Backdrop does not confirm or dismiss deletion',
        );
        await page.keyboard.press('Escape');
        await deletionConfirmation.waitFor({ state: 'detached' });
        await page.waitForFunction(
            () =>
                document.activeElement?.getAttribute('aria-label') ===
                'Eliminar resultado',
        );
        assert.equal(await input('result_30', 'Fase').isDisabled(), false);
        await showDelete('result_30');
        await deletionConfirmation
            .getByRole('button', { name: 'Cancelar', exact: true })
            .click();
        await deletionConfirmation.waitFor({ state: 'detached' });
        assert.equal(await input('result_30', 'Fase').inputValue(), '');
        const writesBeforeDelete = writes.length;
        await showDelete('result_30');
        await deletionConfirmation
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        await deletionConfirmation.waitFor({ state: 'detached' });
        await row('result_30')
            .getByText('Eliminación pendiente', { exact: true })
            .waitFor();
        await page.waitForFunction(
            () =>
                document.activeElement?.getAttribute('aria-label') ===
                'Deshacer eliminación',
        );
        assert(await input('result_30', 'Fase').isDisabled());
        await modal
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await row('result_40').waitFor();
        assert(
            await row('result_30')
                .getByText('Eliminación pendiente', { exact: true })
                .isVisible(),
        );
        page.once('dialog', (dialog) => dialog.dismiss());
        await modal
            .getByRole('button', { name: 'Cerrar', exact: true })
            .first()
            .click();
        assert(await modal.isVisible());
        await row('result_30')
            .getByRole('button', { name: 'Deshacer eliminación', exact: true })
            .click();
        assert.equal(await input('result_30', 'Fase').inputValue(), '');
        assert.equal(await input('result_30', 'Fase').isDisabled(), false);
        await input('result_30', 'Fase').fill('Final');
        assert.equal(
            writes.length,
            writesBeforeDelete,
            'Deletion and undo stay local',
        );
        await modal
            .getByRole('button', { name: 'Cerrar', exact: true })
            .first()
            .click();
        await modal.waitFor({ state: 'detached' });
        // A separate saved result is deleted without changing the inscription or other results.
        results[3].push(result(31, 3));
        await openTrials();
        await row('result_31').waitFor();
        await showDelete('result_31');
        await deletionConfirmation
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        await deletionConfirmation.waitFor({ state: 'detached' });
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1).delete_result_ids, [31]);
        assert.deepEqual(writes.at(-1).rows, {});
        assert.equal(participants[0].entries.length, 3);
        assert(results[3].some((result) => result.id === 30));
        blockResultDelete = true;
        await openTrials();
        await row('result_30').waitFor();
        assert(
            await row('result_30')
                .getByRole('button', {
                    name: /No tienes permiso para actualizar esta competencia/,
                })
                .isDisabled(),
        );
        await modal
            .getByRole('button', { name: 'Cerrar', exact: true })
            .first()
            .click();
        await modal.waitFor({ state: 'detached' });
        blockResultDelete = false;
        // Empty result rows save only an inscription, then support a deferred removal.
        await openTrials();
        await table.waitFor();
        await openSelect();
        await selector
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await option('Otra prueba').click();
        await page.keyboard.press('Escape');
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1).rows, {});
        await athlete().getByText('Pruebas: 4', { exact: true }).waitFor();
        await openTrials();
        await row('entry_4')
            .getByRole('button', { name: 'Quitar prueba', exact: true })
            .click();
        assert.equal(participants[0].entries.length, 4);
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1).remove_trial_ids, [4]);
        await athlete().getByText('Pruebas: 3', { exact: true }).waitFor();
        participants[0].entries.push({
            ...tag(10, 'Relevo', true),
            participation_kind: 'team',
        });
        results[10] = [result(50, 10)];
        await page.reload();
        await athlete().waitFor();
        await openTrials();
        await row('result_50').waitFor();
        assert(
            await row('result_50')
                .getByText('Equipo: Equipo ficticio · Resultado compartido', {
                    exact: true,
                })
                .isVisible(),
        );
        await row('result_50')
            .getByRole('button', { name: 'Detalles', exact: true })
            .click();
        await page
            .getByRole('textbox', {
                name: 'Puntuación propia (opcional)',
                exact: true,
            })
            .fill('12');
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.equal(writes.at(-1).rows.result_50.entry_id, 10);
        assert.equal(writes.at(-1).rows.result_50.score, '12');
        await openTrials();
        await row('result_50').waitFor();
        await showDelete('result_50');
        assert(
            (await deletionConfirmation.textContent()).includes(
                'compartido por el equipo',
            ),
        );
        await deletionConfirmation
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        await deletionConfirmation.waitFor({ state: 'detached' });
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1).delete_result_ids, [50]);
        await openTrials();
        await row('entry_10').waitFor();
        assert(participants[0].entries.some((entry) => entry.id === 10));
        await modal
            .getByRole('button', { name: 'Cerrar', exact: true })
            .first()
            .click();
        await modal.waitFor({ state: 'detached' });
        participants[0].status = 'withdrawn';
        await page.reload();
        await athlete().waitFor();
        await openTrials();
        await table.waitFor();
        assert.equal(
            await modal
                .getByRole('combobox', {
                    name: 'Inscribir en pruebas',
                    exact: true,
                })
                .count(),
            0,
        );
        await page.keyboard.press('Escape');
        participants[0].status = 'called';
        await page.reload();
        await athlete().waitFor();
        for (const dark of [false, true]) {
            await page.evaluate(
                (dark) =>
                    document.documentElement.classList.toggle('dark', dark),
                dark,
            );
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                await openTrials();
                await table.waitFor();
                await page.waitForFunction(
                    () =>
                        !document
                            .getAnimations()
                            .some(
                                (animation) =>
                                    animation.playState === 'running' &&
                                    animation.effect?.getTiming().iterations !==
                                        Infinity,
                            ),
                );
                const detailButton = row('result_30').getByRole('button', {
                    name: 'Detalles',
                    exact: true,
                });
                const detailBox = await detailButton.boundingBox();
                assert(detailBox.width >= (width < 640 ? 36 : 28));
                assert(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <= innerWidth,
                    ),
                );
                const scroll = table.locator('..');
                assert.equal(
                    await scroll.evaluate(
                        (el) => el.scrollWidth > el.clientWidth,
                    ),
                    width < 992,
                    'Compact columns fit desktop; smaller screens scroll inside the modal',
                );
                await input('result_30', 'Fase').focus();
                await page.keyboard.press('Tab');
                assert(
                    await input('result_30', 'Intento').evaluate(
                        (el) => el === document.activeElement,
                    ),
                );
                await scroll.evaluate((el) => {
                    el.scrollLeft = 0;
                });
                await page.waitForFunction(
                    () =>
                        !document
                            .getAnimations()
                            .some(
                                (animation) =>
                                    animation.playState === 'running' &&
                                    animation.effect?.getTiming().iterations !==
                                        Infinity,
                            ),
                );
                await page.screenshot({
                    path: path.join(
                        output,
                        `worksheet-${dark ? 'dark' : 'light'}-${width}.png`,
                    ),
                });
                await page.keyboard.press('Escape');
                await modal.waitFor({ state: 'detached' });
            }
        }
        props.canUpdate = false;
        await page.reload();
        await openTrials();
        await table.waitFor();
        assert.equal(
            await modal
                .getByRole('button', { name: 'Guardar cambios', exact: true })
                .count(),
            0,
        );
        assert.equal(
            await modal
                .getByRole('button', { name: 'Agregar resultado', exact: true })
                .count(),
            0,
        );
        assert.equal(await table.getByRole('textbox').count(), 0);
        await page.keyboard.press('Escape');
        props.canUpdate = true;
        assert.deepEqual(runtimeErrors, []);
        console.log(
            'PASS: accessible deletion dialog, cancel/Escape, saved result deletion, confirmations, undo, permissions, placeholders, top-right timed notifications, hover/focus pause, close and retry without modal dismissal, numeric input and preflight validation, readable field errors, server recovery, dense grid, icon actions, local drafts, atomic submit, teams, keyboard, responsive themes, read-only',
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
