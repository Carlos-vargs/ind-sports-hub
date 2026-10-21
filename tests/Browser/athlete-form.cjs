const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const origin = process.env.IND_TEST_ORIGIN || 'http://localhost:3001';
const output =
    process.env.IND_SCREENSHOT_DIR ||
    path.join(os.tmpdir(), 'ind-athlete-form');
fs.mkdirSync(output, { recursive: true });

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
                timezoneId: 'America/Guatemala',
                colorScheme: 'light',
            },
            {
                name: 'mobile-dark',
                viewport: { width: 390, height: 844 },
                timezoneId: 'Pacific/Auckland',
                colorScheme: 'dark',
            },
        ]) {
            const context = await browser.newContext(scenario);
            await context.addInitScript(
                (scheme) =>
                    localStorage.setItem('ind-sports-hub-theme', scheme),
                scenario.colorScheme,
            );
            const page = await context.newPage();
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            page.setDefaultTimeout(10000);
            const fixture = origin + '/tests/Browser/athlete-form.html';
            await page.goto(fixture);
            await page
                .getByRole('heading', {
                    name: 'Nuevo atleta',
                    exact: true,
                    level: 2,
                })
                .waitFor();
            assert.equal(
                await page.getByLabel('Disciplina', { exact: true }).count(),
                0,
            );
            assert.equal(
                await page
                    .getByText('¿Dispone de pasaporte?', { exact: false })
                    .count(),
                0,
            );
            await page
                .getByLabel('Edad registrada (opcional)', { exact: true })
                .fill('31');
            const birth = page.getByRole('button', {
                name: 'Fecha de nacimiento (opcional)',
                exact: true,
            });
            await birth.click();
            const calendar = page
                .locator('[data-radix-popper-content-wrapper]')
                .filter({ has: page.getByRole('grid') });
            await calendar.getByRole('combobox').nth(1).click();
            await page
                .getByRole('option', { name: '2000', exact: true })
                .click();
            await calendar.getByRole('combobox').first().click();
            await page
                .getByRole('option', { name: 'oct', exact: true })
                .click();
            await calendar.locator('[data-day="2000-10-18"] button').click();
            assert.equal(
                await page
                    .getByLabel('Edad calculada desde el nacimiento', {
                        exact: true,
                    })
                    .inputValue(),
                '26',
            );
            assert.equal(
                await page
                    .getByLabel('Edad calculada desde el nacimiento', {
                        exact: true,
                    })
                    .getAttribute('readonly'),
                '',
            );
            await birth.click();
            await page
                .getByRole('button', { name: 'Limpiar fecha', exact: true })
                .click();
            assert.equal(
                await page
                    .getByLabel('Edad registrada (opcional)', { exact: true })
                    .inputValue(),
                '31',
            );
            const identification = page.getByRole('combobox', {
                name: 'Tipo de identificación (opcional)',
                exact: true,
            });
            await identification.click();
            await page
                .getByRole('option', { name: 'Cédula', exact: true })
                .click();
            await page
                .getByLabel('Número de cédula', { exact: true })
                .fill('CEDULA-FICTICIA');
            await page
                .getByLabel('Cédula: seleccionar archivo', { exact: true })
                .setInputFiles({
                    name: 'pendiente.pdf',
                    mimeType: 'application/pdf',
                    buffer: Buffer.from('%PDF-1.4\nFICTICIO'),
                });
            await page.getByText('pendiente.pdf', { exact: true }).waitFor();
            await identification.click();
            await page
                .getByRole('option', { name: 'Pasaporte', exact: true })
                .click();
            assert.equal(
                await page
                    .getByLabel('Número de cédula', { exact: true })
                    .count(),
                0,
            );
            assert.equal(
                await page.getByText('pendiente.pdf', { exact: true }).count(),
                0,
            );
            await page
                .getByRole('button', { name: 'Subir Pasaporte', exact: true })
                .waitFor();
            await identification.click();
            await page
                .getByRole('option', {
                    name: 'Partida de nacimiento',
                    exact: true,
                })
                .click();
            await page
                .getByRole('button', {
                    name: 'Subir Partida de nacimiento',
                    exact: true,
                })
                .waitFor();
            await identification.click();
            await page
                .getByRole('option', { name: 'Cédula', exact: true })
                .click();
            assert.equal(
                await page
                    .getByLabel('Número de cédula', { exact: true })
                    .inputValue(),
                'CEDULA-FICTICIA',
            );
            const create = page.getByRole('button', {
                name: 'Crear atleta',
                exact: true,
            });
            const footer = create.locator('..');
            assert.equal(
                await footer.evaluate(
                    (e) => getComputedStyle(e).justifyContent,
                ),
                'flex-end',
            );
            assert.equal(
                await page
                    .getByRole('button', {
                        name: 'Transferir de federación',
                        exact: true,
                    })
                    .count(),
                0,
            );
            await page.goto(fixture + '?edit');
            const transfer = page.getByRole('button', {
                name: 'Transferir de federación',
                exact: true,
            });
            await transfer.waitFor();
            assert.equal(await transfer.isEnabled(), true);
            await page
                .getByRole('textbox', { name: 'Nombres', exact: true })
                .fill('Cambio pendiente');
            assert.equal(await transfer.isDisabled(), true);
            await page
                .getByRole('button', { name: 'Descartar cambios', exact: true })
                .click();
            await transfer.click();
            const dialog = page.getByRole('dialog', {
                name: 'Transferir de federación',
                exact: true,
            });
            await dialog.waitFor();
            assert.equal(
                await dialog.evaluate((e) =>
                    e.contains(document.activeElement),
                ),
                true,
            );
            await page.keyboard.press('Escape');
            await dialog.waitFor({ state: 'hidden' });
            await page.waitForFunction(
                () =>
                    document.activeElement?.textContent ===
                    'Transferir de federación',
            );
            assert.equal(
                await transfer.evaluate((e) => e === document.activeElement),
                true,
            );
            await transfer.click();
            await dialog
                .getByRole('combobox', {
                    name: 'Federación de destino',
                    exact: true,
                })
                .click();
            await page
                .getByRole('option', {
                    name: 'Federación ficticia de natación · FFN',
                    exact: true,
                })
                .click();
            await dialog
                .getByLabel('Observación (opcional)', { exact: true })
                .fill('Traslado ficticio');
            assert.equal(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
                true,
            );
            await page.screenshot({
                path: path.join(output, scenario.name + '.png'),
                fullPage: true,
            });
            let body;
            await page.route(
                '**/federations/1/athletes/1/transfer',
                async (route) => {
                    body = route.request().postDataJSON();
                    await route.fulfill({
                        status: 409,
                        headers: { 'X-Inertia-Location': fixture + '?edit' },
                        body: '',
                    });
                },
            );
            await dialog
                .getByRole('button', {
                    name: 'Confirmar transferencia',
                    exact: true,
                })
                .click();
            await page.waitForURL('**/athlete-form.html?edit');
            assert.equal(body.destination_federation_id, '2');
            assert.equal(body.notes, 'Traslado ficticio');
            assert.deepEqual(errors, []);
            console.log(
                'PASS ' +
                    scenario.name +
                    ': age, document selection, pending files, actions, transfer, focus, responsive layout',
            );
            await context.close();
        }
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
