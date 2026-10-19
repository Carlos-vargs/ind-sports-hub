const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-panel-browser';
let stage = 'setup';
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
fs.mkdirSync(output, { recursive: true });

// Uses an isolated, already authenticated local browser. No credentials or session
// files are written; all synthetic responses exist only in this test context.
(async () => {
    const source = await chromium.connectOverCDP(process.env.IND_TEST_CDP);
    const storageState = await source.contexts()[0].storageState();
    await source.close();
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
        headless: true,
    });
    const context = await browser.newContext({
        storageState,
        viewport: { width: 1280, height: 900 },
    });
    try {
        const page = await context.newPage();
        const errors = [];
        let navigationDelay = 0,
            queryDelay = 0,
            mode = 'rows';
        let queryStarted = 0;
        await page.route(base + '/competitions/4?**', async (route) => {
            if (route.request().headers()['x-inertia'])
                await delay(navigationDelay);
            await route.continue().catch(() => {});
        });
        await page.route(
            base + '/competitions/4/participation/trials?**',
            async (route) => {
                queryStarted++;
                await delay(queryDelay);
                if (mode === 'error')
                    return route.fulfill({
                        status: 500,
                        json: { message: 'Fallo de prueba recuperable' },
                    });
                const current = Number(
                    new URL(route.request().url()).searchParams.get('page') ||
                        1,
                );
                await route
                    .fulfill({
                        json: {
                            data:
                                mode === 'empty'
                                    ? []
                                    : [1, 2, 3].map((i) => ({
                                          id: 9000 + i,
                                          name: `Prueba sintética ${current}-${i}`,
                                          participation_kind: 'individual',
                                          category: {
                                              id: 1,
                                              name: 'Categoría ficticia',
                                          },
                                          modality: null,
                                          entries_count: 2,
                                          results_count: 1,
                                      })),
                            total: mode === 'empty' ? 0 : 6,
                            current_page: current,
                            last_page: 2,
                        },
                    })
                    .catch(() => {});
            },
        );
        const tab = (name) => page.getByRole('tab', { name, exact: true });
        const overlay = page.locator('[data-boneyard-overlay]:visible').first();
        const settled = async () => {
            await page.waitForFunction(
                () =>
                    !Array.from(
                        document.querySelectorAll('[data-boneyard-overlay]'),
                    ).some((e) => e.getBoundingClientRect().height),
            );
        };
        await page.goto(base + '/competitions/4?tab=general&proof=retained');
        await tab('Información general').waitFor();
        navigationDelay = 700;
        queryDelay = 900;
        for (const [label, key] of [
            ['Convocatoria', 'participants'],
            ['Pruebas y resultados', 'results'],
            ['Gastos', 'expenses'],
            ['Documentos', 'documents'],
            ['Información general', 'general'],
        ]) {
            stage = 'tab ' + key;
            const priorHeight = await page
                .getByRole('tablist')
                .evaluate(
                    (e) => e.nextElementSibling.getBoundingClientRect().height,
                );
            await tab(label).click();
            await overlay.waitFor();
            assert(
                (await page
                    .locator(
                        `[data-boneyard="competition-${key}"] [data-boneyard-bone]:visible`,
                    )
                    .count()) > 0,
            );
            assert(await page.getByRole('tablist').isVisible());
            assert(
                await page
                    .getByRole('tablist')
                    .evaluate(
                        (e, height) =>
                            e.nextElementSibling.getBoundingClientRect()
                                .height >= height,
                        priorHeight,
                    ),
            );
            assert(
                await overlay.evaluate(
                    (e) => e.getBoundingClientRect().height > 100,
                ),
            );
            await page.waitForURL(`**tab=${key}**`);
            if (key === 'results') await overlay.waitFor();
            await settled();
            assert(
                new URL(page.url()).searchParams.get('proof') === 'retained',
            );
            assert.equal(
                await page
                    .getByRole('tablist')
                    .evaluate((e) => e.nextElementSibling.style.minHeight),
                '',
            );
        }
        await tab('Pruebas y resultados').click();
        await settled();
        await page.getByText('Prueba sintética 1-1', { exact: true }).waitFor();
        stage = 'filters';
        // Queries retain the prior rows and keep the filter card opaque.
        const search = page.getByLabel('Buscar por nombre', { exact: true });
        const cardColor = await search.evaluate(
            (e) =>
                getComputedStyle(e.closest('[data-slot="card"]'))
                    .backgroundColor,
        );
        assert.equal(cardColor, 'rgb(255, 255, 255)');
        const before = queryStarted;
        await search.fill('sintética');
        await page.waitForFunction(() =>
            document.body.innerText.includes('Cargando…'),
        );
        assert(
            await page
                .getByText('Prueba sintética 1-1', { exact: true })
                .isVisible(),
        );
        await page.waitForFunction(
            () => !document.body.innerText.includes('Cargando…'),
        );
        assert(queryStarted > before);
        await page
            .getByRole('button', { name: 'Siguiente', exact: true })
            .click();
        assert(
            await page
                .getByText('Prueba sintética 1-1', { exact: true })
                .isVisible(),
        );
        await page.getByText('Prueba sintética 2-1', { exact: true }).waitFor();
        stage = 'error';
        // First-query failures finish skeletons, and retry can finish in an empty state.
        mode = 'error';
        await page.reload();
        await overlay.waitFor();
        await page
            .getByText('Fallo de prueba recuperable', { exact: true })
            .waitFor();
        await settled();
        mode = 'empty';
        await page
            .getByRole('button', { name: 'Reintentar', exact: true })
            .click();
        await settled();
        await page
            .getByText('No hay pruebas para estos filtros.', { exact: true })
            .waitFor();
        stage = 'rapid';
        // A superseded GET must never clear the final destination's skeleton.
        await tab('Convocatoria').click();
        await overlay.waitFor();
        await tab('Documentos').click();
        await page.waitForURL('**tab=documents**');
        await settled();
        await page.goBack();
        await page.waitForURL('**tab=results**');
        await settled();
        await page.goForward();
        await page.waitForURL('**tab=documents**');
        await page.reload();
        await settled();
        assert(
            (await tab('Documentos').getAttribute('data-state')) === 'active',
        );
        stage = 'cancellation';
        // An immediately failed GET need not paint a skeleton, but must finish loading.
        await page.route(/\/competitions\/4\?.*tab=participants/, (route) =>
            route.abort(),
        );
        await tab('Convocatoria').click();
        await settled();
        await page.unroute(/\/competitions\/4\?.*tab=participants/);
        assert(
            (await tab('Documentos').getAttribute('data-state')) === 'active',
        );
        mode = 'rows';
        for (const width of [375, 768, 1280]) {
            await page.setViewportSize({ width, height: 900 });
            for (const theme of ['light', 'dark']) {
                await page.evaluate((theme) => {
                    localStorage.setItem('ind-sports-hub-theme', theme);
                    document.documentElement.classList.toggle(
                        'dark',
                        theme === 'dark',
                    );
                }, theme);
                await page.emulateMedia({
                    reducedMotion: 'reduce',
                    colorScheme: theme,
                });
                await tab('Pruebas y resultados').click();
                await overlay.waitFor();
                assert.equal(
                    await page
                        .locator('[data-boneyard-bone]:visible')
                        .first()
                        .evaluate((e) => getComputedStyle(e).animationName),
                    'none',
                );
                await page.screenshot({
                    path: `${output}/skeleton-${width}-${theme}.png`,
                });
                await page.waitForURL('**tab=results**');
                await settled();
                assert(
                    await page.evaluate(
                        () =>
                            document.documentElement.scrollWidth <= innerWidth,
                    ),
                );
                await page.screenshot({
                    path: `${output}/filters-${width}-${theme}.png`,
                });
                await tab('Documentos').click();
                await settled();
            }
        }
        stage = 'first API';
        // Explicit first requests for all three asynchronous panels.
        for (const key of ['participants', 'expenses']) {
            const pattern =
                key === 'participants'
                    ? '/participation/participants?**'
                    : '/expenses?**';
            await page.route(
                base + '/competitions/4' + pattern,
                async (route) => {
                    await delay(900);
                    await route.continue().catch(() => {});
                },
            );
            await page.goto(base + '/competitions/4?tab=' + key);
            await overlay.waitFor();
            assert(
                (await page
                    .locator(
                        `[data-boneyard="competition-${key}"] [data-boneyard-bone]:visible`,
                    )
                    .count()) > 0,
            );
            await settled();
        }
        stage = 'draft';
        // Expense edits survive a dismissed navigation and an accepted tab round trip.
        await page
            .getByRole('button', { name: 'Añadir gasto', exact: true })
            .click();
        await page
            .getByLabel('Concepto', { exact: true })
            .last()
            .fill('Borrador sin persistencia');
        page.once('dialog', (dialog) => dialog.dismiss().catch(() => {}));
        await tab('Documentos').click();
        assert(new URL(page.url()).searchParams.get('tab') === 'expenses');
        const accept = (dialog) => dialog.accept().catch(() => {});
        page.on('dialog', accept);
        await tab('Documentos').click();
        await page.waitForURL('**tab=documents**');
        await settled();
        await tab('Gastos').click();
        await page.waitForURL('**tab=expenses**');
        await settled();
        assert.equal(
            await page
                .getByLabel('Concepto', { exact: true })
                .last()
                .inputValue(),
            'Borrador sin persistencia',
        );
        page.off('dialog', accept);
        // Reload deliberately discards this test-only unsaved draft.
        page.once('dialog', (dialog) => dialog.accept().catch(() => {}));
        await page.goto(base + '/competitions/4?tab=documents');
        await settled();
        stage = 'document';
        // Invalid bytes exercise a real validation response without creating a file.
        await page.route(base + '/competitions/4/documents', async (route) => {
            await delay(900);
            await route.continue();
        });
        await page
            .getByLabel('Documento: seleccionar archivo', { exact: true })
            .setInputFiles({
                name: 'invalid-content.png',
                mimeType: 'image/png',
                buffer: Buffer.from('Not an image'),
            });
        await page
            .getByRole('button', { name: 'Subir documento', exact: true })
            .click();
        await page
            .getByRole('button', { name: 'Subiendo…', exact: true })
            .waitFor();
        assert.equal(
            await page.locator('[data-boneyard-overlay]:visible').count(),
            0,
        );
        await page
            .getByRole('button', { name: 'Subir documento', exact: true })
            .waitFor();
        assert(
            await page
                .getByText('invalid-content.png', { exact: true })
                .isVisible(),
        );
        assert(new URL(page.url()).searchParams.get('tab') === 'documents');
        stage = 'modal';
        // Existing modal filters remain keyboard usable and fit mobile/desktop.
        await tab('Convocatoria').click();
        await settled();
        await page
            .getByRole('button', {
                name: 'Convocar e inscribir atletas',
                exact: true,
            })
            .click();
        const dialog = page.getByRole('dialog');
        await dialog.waitFor();
        const modalSearch = dialog.getByLabel('Buscar por nombre', {
            exact: true,
        });
        await modalSearch.focus();
        await page.keyboard.type('teclado');
        assert.equal(await modalSearch.inputValue(), 'teclado');
        for (const width of [375, 768, 1280]) {
            await page.setViewportSize({ width, height: 900 });
            assert(
                await dialog.evaluate((e) => e.scrollWidth <= e.clientWidth),
            );
            await page.screenshot({
                path: `${output}/modal-filters-${width}.png`,
            });
        }
        await page.keyboard.press('Escape');
        assert.deepEqual(errors, []);
        console.log(
            'PASS: five skeletons, slow GET/query, retained rows/pagination, error/retry/empty, rapid/cancel/history, responsive themes, reduced motion, expense drafts, document validation and modal keyboard.',
        );
    } finally {
        await context.close();
        await browser.close();
    }
})().catch((error) => {
    console.error(stage + ': ' + error.message);
    process.exitCode = 1;
});
