// Synthetic read/write fixtures against the real built application. No real records are changed.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = path.join(os.tmpdir(), 'ind-trial-worksheet');
fs.mkdirSync(output, { recursive: true });
const root = path.resolve(__dirname, '../..');
const shared = require('./competition-calendar.fixture.json');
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
    teams: [{ id: 9, name: 'Selección común' }],
    linkedUsers: [],
    changes: [],
    participantCounts: { called: 3 },
    bulkSummary: null,
    bulkRequestKey: '00000000-0000-4000-8000-000000000001',
};
const people = [1, 2, 3, 4].map((id) => ({
    id,
    athlete_id: 200 + id,
    name: `Atleta ${id}`,
    status: id === 4 ? 'withdrawn' : 'called',
    role: 'Atleta',
    person_id: null,
    entries: [],
}));
const trials = [
    {
        id: 10,
        name: 'Relevo',
        participation_kind: 'team',
        category: null,
        modality: null,
        category_id: null,
        modality_id: null,
    },
    {
        id: 11,
        name: '100 metros',
        participation_kind: 'individual',
        category: null,
        modality: null,
        category_id: null,
        modality_id: null,
    },
];
const result = (id, entry) => ({
    id,
    competition_entry_id: entry,
    phase: 'Final',
    attempt: null,
    position: null,
    mark: '85',
    unit: 's',
    score: null,
    opponent_score: null,
    opponent: null,
    opponent_representation: null,
    outcome: null,
    is_final: false,
    medal: null,
    notes: null,
    recognized_participant_id: null,
});
const entry = (id, name, trial, peopleIds, results = []) => ({
    id,
    name,
    competition_trial_id: trial,
    national_team_id: trial === 10 ? 9 : null,
    members: peopleIds.map((id) => ({
        id,
        competition_participant_id: id,
        athlete_id: 200 + id,
        name: `Atleta ${id}`,
    })),
    results,
});
const entries = [
    entry(1, 'Grupo A', 10, [1]),
    entry(2, 'Grupo B', 10, [2], [result(30, 2)]),
];
// Existing members outside the current candidate pages must keep their labels.
const longMemberName =
    'Integrante con un nombre y apellidos suficientemente largos para verificar el truncado del tag sin ensanchar el editor';
entries[0].members.push(
    ...Array.from({ length: 20 }, (_, index) => ({
        id: 10 + index,
        competition_participant_id: 10 + index,
        athlete_id: 210 + index,
        name:
            index === 0
                ? longMemberName
                : `Integrante fuera de página ${index}`,
    })),
);
const pagination = (data, current = 1, size = 12) => ({
    data: data.slice((current - 1) * size, current * size),
    current_page: current,
    last_page: Math.max(1, Math.ceil(data.length / size)),
    total: data.length,
});
const pageData = (errors = {}) => ({
    component: 'Competitions/Show',
    props: { ...props, activeTab: 'results', errors },
    url: '/competitions/4?tab=results',
    version: null,
    clearHistory: false,
    encryptHistory: false,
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
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        let rejectSave = false,
            nextEntry = 3,
            nextResult = 100;
        const writes = [],
            enrollments = [];
        const template = await (await context.request.get(origin)).text();
        assert(template.includes('data-page='));
        const html = () =>
            template.replace(
                /data-page="[^"]*"/,
                'data-page="' +
                    JSON.stringify(pageData())
                        .replace(/&/g, '&amp;')
                        .replace(/"/g, '&quot;')
                        .replace(/</g, '&lt;') +
                    '"',
            );
        await page.route(origin + '/logo-ind.png', async (route) =>
            route.fulfill({ response: await route.fetch() }),
        );
        await page.route(origin + '/build/**', async (route) =>
            route.fulfill({ response: await route.fetch() }),
        );
        await page.route(origin + '/competitions/4**', async (route) => {
            const req = route.request(),
                url = new URL(req.url()),
                suffix = url.pathname.slice('/competitions/4'.length);
            const json = (value) => route.fulfill({ json: value });
            const saved = (errors = {}) =>
                route.fulfill({
                    headers: { 'x-inertia': 'true' },
                    json: pageData(errors),
                });
            const worksheet = suffix.match(/^\/trials\/(\d+)\/worksheet$/);
            if (worksheet) {
                const trialId = Number(worksheet[1]),
                    trial = trials.find((item) => item.id === trialId);
                if (req.method() === 'GET') {
                    const list = entries.filter(
                        (item) =>
                            item.competition_trial_id === trialId &&
                            item.name
                                .toLowerCase()
                                .includes(
                                    (
                                        url.searchParams.get('q') || ''
                                    ).toLowerCase(),
                                ),
                    );
                    const metadata = (item) => ({
                        id: item.id,
                        trial_id: trialId,
                        name: trial.name,
                        category: null,
                        modality: null,
                        participation_kind: trial.participation_kind,
                        has_results: item.results.length > 0,
                        entry_name: item.name,
                        members: item.members.map((m) => ({
                            id: m.competition_participant_id,
                            name: m.name,
                        })),
                    });
                    const rows = list.flatMap((item) =>
                        (item.results.length ? item.results : [null]).map(
                            (r) => ({
                                key: r ? `result_${r.id}` : `entry_${item.id}`,
                                entry: metadata(item),
                                result: r,
                                can_delete_result: props.canUpdate,
                                delete_block_reason: null,
                            }),
                        ),
                    );
                    return json({
                        ...pagination(
                            rows,
                            Number(url.searchParams.get('page') || 1),
                            2,
                        ),
                        entries: list.map(metadata),
                    });
                }
                const data = req.postDataJSON();
                writes.push(data);
                if (rejectSave)
                    return saved({
                        [`rows.${Object.keys(data.rows)[0]}.unit`]:
                            'Revisa la unidad de esta fila.',
                    });
                for (const item of entries)
                    item.results = item.results.filter(
                        (r) => !data.delete_result_ids.includes(r.id),
                    );
                for (const value of Object.values(data.rows)) {
                    const item = entries.find(
                        (item) => item.id === value.entry_id,
                    );
                    const r = {
                        ...result(value.id || nextResult++, item.id),
                        ...value,
                    };
                    r.id ||= nextResult - 1;
                    item.results = [
                        ...item.results.filter((r) => r.id !== value.id),
                        r,
                    ];
                }
                return saved();
            }
            if (suffix === '/participation/trials')
                return json(
                    pagination(
                        trials
                            .map((item) => ({
                                ...item,
                                entries_count: entries.filter(
                                    (e) => e.competition_trial_id === item.id,
                                ).length,
                                results_count: entries
                                    .filter(
                                        (e) =>
                                            e.competition_trial_id === item.id,
                                    )
                                    .reduce(
                                        (count, e) => count + e.results.length,
                                        0,
                                    ),
                            }))
                            .filter((item) =>
                                item.name
                                    .toLowerCase()
                                    .includes(
                                        (
                                            url.searchParams.get('q') || ''
                                        ).toLowerCase(),
                                    ),
                            ),
                    ),
                );
            if (
                suffix === '/participation/participants' &&
                url.searchParams.get('q') === 'error'
            )
                return route.fulfill({
                    status: 503,
                    json: { message: 'No se pudieron cargar los integrantes.' },
                });
            if (suffix === '/participation/participants')
                return json(
                    pagination(
                        people.filter((p) =>
                            p.name
                                .toLowerCase()
                                .includes(
                                    (
                                        url.searchParams.get('q') || ''
                                    ).toLowerCase(),
                                ),
                        ),
                        Number(url.searchParams.get('page') || 1),
                        2,
                    ),
                );
            if (suffix.startsWith('/participation/entries/')) {
                const item = entries.find(
                    (e) => e.id === Number(suffix.split('/').at(-1)),
                );
                return json({
                    entry: item,
                    results: pagination(item.results),
                });
            }
            if (suffix === '/entries' || /^\/entries\/\d+$/.test(suffix)) {
                const data = req.postDataJSON();
                enrollments.push(data);
                const id =
                    suffix === '/entries'
                        ? nextEntry++
                        : Number(suffix.split('/').at(-1));
                const value = entry(
                    id,
                    data.name,
                    Number(data.competition_trial_id),
                    data.participant_ids,
                );
                value.national_team_id = Number(data.national_team_id) || null;
                const index = entries.findIndex((item) => item.id === id);
                if (index < 0) entries.push(value);
                else entries[index] = value;
                return saved();
            }
            if (suffix === '/participation') {
                const data = req.postDataJSON();
                enrollments.push(data);
                for (const assignment of data.assignments)
                    for (const athleteId of assignment.athlete_ids) {
                        const p = people.find(
                            (p) => p.athlete_id === athleteId,
                        );
                        if (
                            !entries.some(
                                (e) =>
                                    e.competition_trial_id ===
                                        assignment.trial_id &&
                                    e.members.some(
                                        (m) => m.athlete_id === athleteId,
                                    ),
                            )
                        )
                            entries.push(
                                entry(
                                    nextEntry++,
                                    p.name,
                                    assignment.trial_id,
                                    [p.id],
                                ),
                            );
                    }
                return saved();
            }
            if (req.isNavigationRequest())
                return route.fulfill({
                    contentType: 'text/html',
                    body: html(),
                });
            return route.fulfill({
                status: 404,
                json: { message: 'Fixture missing: ' + suffix },
            });
        });
        await page.goto(origin + '/competitions/4?tab=results');
        const card = (id) => page.locator(`[data-trial-id="${id}"]`);
        const openTrial = async (id) => {
            await card(id)
                .getByRole('button', { name: /^Acciones de/ })
                .click();
            await page
                .getByRole('menuitem', {
                    name: 'Inscripciones y resultados',
                    exact: true,
                })
                .click();
        };
        const modal = page.getByRole('dialog');
        const table = modal.getByRole('table', {
            name: 'Hoja de resultados de la prueba',
        });
        const row = (key) => table.locator(`[data-row-key="${key}"]`);
        const field = (key, label) =>
            row(key).getByRole('textbox', { name: new RegExp('^' + label) });
        await card(10)
            .getByText('2 equipos · 1 resultado', { exact: true })
            .waitFor();
        await openTrial(10);
        await table.waitFor();
        assert(
            await table
                .getByRole('columnheader', {
                    name: 'Atleta o equipo',
                    exact: true,
                })
                .isVisible(),
        );
        assert(
            await row('entry_1')
                .getByText('Grupo A', { exact: true })
                .isVisible(),
        );
        await field('entry_1', 'Fase').fill('Semifinal');
        await field('entry_1', 'Marca').fill('90');
        await field('entry_1', 'Unidad').fill('s');
        assert.equal(writes.length, 0);
        page.once('dialog', (dialog) => dialog.dismiss());
        await modal
            .getByRole('button', { name: 'Cerrar', exact: true })
            .first()
            .click();
        assert(
            await table.isVisible(),
            'Discard cancellation keeps the trial worksheet',
        );
        // Create several teams with a common reference without losing the pending result.
        for (const name of ['Grupo C', 'Grupo D']) {
            await modal
                .getByRole('button', { name: 'Inscribir equipo', exact: true })
                .click();
            await modal
                .getByRole('textbox', {
                    name: 'Nombre de la participación',
                    exact: true,
                })
                .fill(name);
            if (name === 'Grupo C') {
                page.once('dialog', (dialog) => dialog.dismiss());
                await modal
                    .getByRole('button', {
                        name: 'Volver a resultados',
                        exact: true,
                    })
                    .click();
                assert.equal(
                    await modal
                        .getByRole('textbox', {
                            name: 'Nombre de la participación',
                            exact: true,
                        })
                        .inputValue(),
                    name,
                );
            }

            await modal
                .getByRole('combobox', {
                    name: 'Selección de referencia (opcional)',
                    exact: true,
                })
                .click();
            await page
                .getByRole('option', { name: 'Selección común', exact: true })
                .click();
            const members = modal.getByRole('button', {
                name: 'Integrantes',
                exact: true,
            });
            assert(
                (await modal.boundingBox()).width < 700,
                'Roster modal is compact',
            );
            await members.click();
            const choices = page.getByRole('group', {
                name: 'Integrantes',
                exact: true,
            });
            await choices
                .getByRole('checkbox', { name: 'Atleta 1', exact: true })
                .click();
            await choices
                .getByRole('checkbox', { name: 'Atleta 2', exact: true })
                .click();
            assert(
                await choices.isVisible(),
                'Multiselect stays open for consecutive selection',
            );
            await page
                .getByRole('button', { name: 'Siguiente', exact: true })
                .click();
            await choices
                .getByRole('checkbox', { name: 'Atleta 3', exact: true })
                .waitFor();
            assert(
                await choices
                    .getByRole('checkbox', { name: 'Atleta 4', exact: true })
                    .isDisabled(),
                'Withdrawn athlete blocked',
            );
            await choices
                .getByRole('checkbox', { name: 'Atleta 3', exact: true })
                .click();
            const memberSearch = page.getByRole('textbox', {
                name: 'Buscar integrante',
                exact: true,
            });
            await memberSearch.fill('Atleta 1');
            await choices
                .getByRole('checkbox', { name: 'Atleta 1', exact: true })
                .waitFor();
            assert(
                await choices
                    .getByRole('checkbox', { name: 'Atleta 1', exact: true })
                    .isChecked(),
                'Selection survives remote search and pages',
            );
            await memberSearch.press('Escape');
            const tags = modal.getByRole('list', {
                name: 'Integrantes seleccionados',
                exact: true,
            });
            await tags
                .getByRole('button', { name: 'Quitar Atleta 2', exact: true })
                .click();
            await tags
                .getByRole('button', { name: 'Quitar Atleta 1', exact: true })
                .focus();
            await page.keyboard.press('Enter');
            assert.equal(await tags.getByRole('listitem').count(), 1);
            assert(
                await tags
                    .getByRole('button', {
                        name: 'Quitar Atleta 3',
                        exact: true,
                    })
                    .evaluate((el) => el === document.activeElement),
                'Removing a tag preserves keyboard focus',
            );
            assert.equal(
                writes.length,
                0,
                'Selection changes do not save results',
            );
            assert.equal(
                enrollments.length,
                name === 'Grupo C' ? 0 : 1,
                'Selection changes do not save enrollment',
            );
            await modal
                .getByRole('button', { name: 'Inscribir equipo', exact: true })
                .click();
            await table.waitFor();
            assert.equal(await field('entry_1', 'Marca').inputValue(), '90');
        }
        assert.equal(entries.filter((e) => e.national_team_id === 9).length, 4);
        assert.equal(enrollments.length, 2);
        assert.equal(writes.length, 0);
        await modal
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        await row('entry_3').waitFor();
        assert.equal(await field('entry_1', 'Marca').inputValue(), '90');
        await modal
            .getByRole('textbox', {
                name: 'Buscar atleta o equipo inscrito',
                exact: true,
            })
            .fill('Grupo D');
        await row('entry_4').waitFor();
        await row('entry_3').waitFor({ state: 'detached' });
        assert.equal(await field('entry_1', 'Marca').inputValue(), '90');
        await modal
            .getByRole('textbox', {
                name: 'Buscar atleta o equipo inscrito',
                exact: true,
            })
            .fill('');
        await row('result_30').waitFor();
        // Editing the empty roster also preserves pending worksheet cells.
        await row('entry_1')
            .getByRole('button', { name: 'Editar nómina', exact: true })
            .click();
        await modal
            .getByRole('textbox', {
                name: 'Nombre de la participación',
                exact: true,
            })
            .fill('Grupo A corregido');
        const initialTag = modal.getByRole('button', {
            name: 'Quitar Atleta 1',
            exact: true,
        });
        assert(await initialTag.isVisible(), 'Initial members are tags');
        const selectedMembers = modal.getByRole('list', {
            name: 'Integrantes seleccionados',
            exact: true,
        });
        assert.equal(await selectedMembers.getByRole('listitem').count(), 21);
        assert(
            await selectedMembers
                .getByTitle(longMemberName, { exact: true })
                .isVisible(),
            'Off-page initial name is preserved',
        );
        assert(
            await selectedMembers.evaluate(
                (el) =>
                    el.clientHeight <= 160 && el.scrollHeight > el.clientHeight,
            ),
            'Many tags scroll in a compact area',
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
                    await modal.evaluate(
                        (el) => el.scrollWidth <= el.clientWidth + 1,
                    ),
                    'Compact roster has no horizontal overflow',
                );
                await modal
                    .getByRole('button', { name: 'Integrantes', exact: true })
                    .click();
                const search = page.getByRole('textbox', {
                    name: 'Buscar integrante',
                    exact: true,
                });
                assert(await search.isVisible());
                await search.press('Escape');
            }
        }
        await page.setViewportSize({ width: 1280, height: 900 });
        await initialTag.click();
        await modal
            .getByRole('button', { name: 'Integrantes', exact: true })
            .click();
        const search = page.getByRole('textbox', {
            name: 'Buscar integrante',
            exact: true,
        });
        await search.fill('error');
        await page
            .getByText('No se pudieron cargar los integrantes.', {
                exact: true,
            })
            .waitFor();
        await search.fill('Nadie');
        await page
            .getByText('No se encontraron atletas convocados.', { exact: true })
            .waitFor();
        await search.fill('Atleta 1');
        await page
            .getByRole('checkbox', { name: 'Atleta 1', exact: true })
            .waitFor();
        await search.press('ArrowDown');
        await page.keyboard.press('Space');
        await page.keyboard.press('Escape');
        await initialTag.waitFor();
        assert.equal(
            writes.length,
            0,
            'Editing roster never writes the worksheet draft',
        );
        await modal
            .getByRole('button', { name: 'Guardar nómina', exact: true })
            .click();
        await table.waitFor();
        assert.equal(await field('entry_1', 'Marca').inputValue(), '90');
        await row('entry_1')
            .getByText('Grupo A corregido', { exact: true })
            .waitFor();
        await field('result_30', 'Marca').fill('88');
        rejectSave = true;
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await row('entry_1')
            .getByText('Revisa la unidad de esta fila.', { exact: true })
            .waitFor();
        assert.equal(await field('result_30', 'Marca').inputValue(), '88');
        const requestKey = writes.at(-1).request_key;
        rejectSave = false;
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.equal(writes.at(-1).request_key, requestKey);
        assert.equal(Object.keys(writes.at(-1).rows).length, 2);
        await card(10)
            .getByText('4 equipos · 2 resultados', { exact: true })
            .waitFor();
        await openTrial(10);
        await row('result_30').waitFor();
        assert.equal(
            await row('result_30')
                .getByRole('button', { name: 'Editar nómina', exact: true })
                .count(),
            0,
        );
        assert.equal(await modal.getByRole('button', { name: 'Vincular declaración previa', exact: true }).count(), 0);
        // Multiple attempts, local deletion/undo and one confirmed batch.
        await modal
            .getByRole('button', { name: 'Agregar resultado', exact: true })
            .click();
        const extra = table.locator('[data-row-key^="new_"]');
        await extra.getByRole('combobox', { name: /^Inscripción/ }).click();
        await page
            .getByRole('option', { name: 'Grupo A corregido', exact: true })
            .click();
        await extra.getByRole('textbox', { name: /^Fase/ }).fill('Final');
        await extra.getByRole('textbox', { name: /^Intento/ }).fill('2');
        await row('result_30')
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        const confirmation = page.getByRole('alertdialog', {
            name: 'Eliminar resultado',
            exact: true,
        });
        await confirmation
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        await row('result_30')
            .getByText('Eliminación pendiente', { exact: true })
            .waitFor();
        await row('result_30')
            .getByRole('button', { name: 'Deshacer eliminación', exact: true })
            .click();
        await row('result_30')
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        await confirmation
            .getByRole('button', { name: 'Eliminar resultado', exact: true })
            .click();
        await modal
            .getByRole('button', { name: 'Guardar cambios', exact: true })
            .click();
        await modal.waitFor({ state: 'detached' });
        assert.deepEqual(writes.at(-1).delete_result_ids, [30]);
        await openTrial(11);
        await table.waitFor();
        await modal
            .getByRole('button', { name: 'Inscribir atletas', exact: true })
            .click();
        const enrollmentSearch = modal.getByRole('textbox', {
            name: 'Buscar por nombre',
            exact: true,
        });
        assert.equal(
            await enrollmentSearch.evaluate((el) =>
                el.closest('[data-slot="card"]'),
            ),
            null,
            'Enrollment search is not wrapped in a card',
        );
        await modal.getByText('Atleta 1', { exact: true }).click();
        await modal.getByText('Atleta 2', { exact: true }).click();
        await modal
            .getByRole('button', { name: 'Inscribir atletas', exact: true })
            .click();
        await table.waitFor();
        assert.equal(
            entries.filter((e) => e.competition_trial_id === 11).length,
            2,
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
                    await table.evaluate(
                        (element) =>
                            element.parentElement.scrollWidth >=
                            element.parentElement.clientWidth,
                    ),
                );
                assert(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <=
                            window.innerWidth,
                    ),
                );
                const first = table.locator('[data-row-key]').first();
                await first.getByRole('textbox', { name: /^Fase/ }).focus();
                await page.keyboard.press('Tab');
                assert.equal(
                    await page.locator(':focus').getAttribute('placeholder'),
                    'Intento',
                );
            }
        }
        await page.keyboard.press('Escape');
        props.canUpdate = false;
        await page.reload();
        await openTrial(10);
        await table.waitFor();
        assert.equal(
            await modal
                .getByRole('button', { name: 'Guardar cambios', exact: true })
                .count(),
            0,
        );
        assert.equal(
            await modal
                .getByRole('button', { name: 'Inscribir equipo', exact: true })
                .count(),
            0,
        );
        await page.keyboard.press('Escape');
        props.canUpdate = true;
        assert.deepEqual(errors, []);
        console.log(
            'PASS: compact roster multiselect/tags, remote pagination/search/errors, long names/many tags, keyboard focus, compact trial cards, multiple teams, individual enrollment, whole-trial drafts, errors and retries, roster editing, independent history, deletion, pagination/search, responsive themes, keyboard and permissions',
        );
        if (process.env.IND_CAPTURE_BONES) {
            const pkg = fs
                .readdirSync(path.join(root, 'node_modules/.pnpm'))
                .find((name) => name.startsWith('boneyard-js@'));
            const extract = fs.readFileSync(
                path.join(
                    root,
                    'node_modules/.pnpm',
                    pkg,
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
            await page.route(
                origin + '/competitions/4/participation/trials?**',
                (route) =>
                    route.fulfill({
                        json: pagination(
                            Array.from({ length: 3 }, (_, i) => ({
                                id: 9100 + i,
                                name: `Prueba ficticia ${i + 1}`,
                                participation_kind: 'individual',
                                category: { id: 1, name: 'Categoría ficticia' },
                                modality: null,
                                entries_count: 3,
                                results_count: 2,
                            })),
                        ),
                    }),
            );
            const captures = { breakpoints: {} };
            for (const width of [375, 768, 1280]) {
                await page.setViewportSize({ width, height: 900 });
                await page.goto(origin + '/competitions/4?tab=results');
                await card(9100).waitFor();
                await page.evaluate(() => document.fonts.ready);
                captures.breakpoints[width] = await page.evaluate(async () => {
                    const { snapshotBones } =
                        await import('/__test/boneyard-extract.js');
                    return snapshotBones(
                        document.querySelector(
                            '[data-boneyard="competition-results"]',
                        ),
                        'competition-results',
                    );
                });
                assert(captures.breakpoints[width].bones.length);
            }
            fs.writeFileSync(
                path.join(output, 'competition-results.bones.json'),
                JSON.stringify(captures, null, 2) + '\n',
            );
            console.log('PASS: Boneyard results panel at three breakpoints');
        }
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
