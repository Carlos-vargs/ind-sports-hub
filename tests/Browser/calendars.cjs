const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const base =
    process.env.IND_TEST_BASE_URL ||
    'http://localhost:3001/tests/Browser/calendars.html';
const output =
    process.env.IND_SCREENSHOT_DIR || path.join(os.tmpdir(), 'ind-calendars');
fs.mkdirSync(output, { recursive: true });

(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
        headless: true,
    });
    const errors = [];
    try {
        for (const scenario of [
            {
                name: 'desktop-light',
                viewport: { width: 1280, height: 900 },
                timezoneId: 'America/Guatemala',
                dark: false,
            },
            {
                name: 'mobile-dark',
                viewport: { width: 390, height: 844 },
                timezoneId: 'Pacific/Auckland',
                dark: true,
            },
        ]) {
            const context = await browser.newContext(scenario);
            const page = await context.newPage();
            page.setDefaultTimeout(10000);
            page.on('pageerror', (error) => errors.push(error.message));
            const load = async (query = '') => {
                await page.goto(base + query);
                await page
                    .getByRole('heading', { name: 'Calendar-01', exact: true })
                    .waitFor();
                await page.evaluate(
                    (dark) =>
                        document.documentElement.classList.toggle('dark', dark),
                    scenario.dark,
                );
            };
            const value = async () =>
                JSON.parse(await page.getByTestId('period').textContent());
            const trigger = () =>
                page.getByRole('button', {
                    name: 'Período (opcional)',
                    exact: true,
                });
            const popup = () =>
                page.locator('[data-radix-popper-content-wrapper]').filter({
                    has: page.getByRole('group', {
                        name: 'Extremo del período',
                    }),
                });
            const day = (scope, number) =>
                scope.getByRole('button', {
                    name: new RegExp(`, ${number} de octubre de 2026`),
                });
            await load();

            // Standard selection and keyboard navigation use DayPicker's own focus logic.
            await day(
                page.getByRole('region', { name: 'Estándar', exact: true }),
                18,
            ).click();
            const dateTrigger = page.getByRole('button', {
                name: 'Fecha',
                exact: true,
            });
            await dateTrigger.click();
            await page
                .locator(
                    '[data-radix-popper-content-wrapper] button[data-selected-single=true]',
                )
                .press('ArrowRight');
            await page.keyboard.press('Enter');
            assert.equal(
                await page.getByTestId('single').textContent(),
                '2026-10-19',
            );
            assert.equal(
                await dateTrigger.evaluate(
                    (element) => element === document.activeElement,
                ),
                true,
            );
            await dateTrigger.click();
            await page
                .getByRole('button', { name: 'Limpiar fecha', exact: true })
                .click();
            assert.equal(await page.getByTestId('single').textContent(), '');

            const navigation = page.getByRole('region', {
                name: 'Mes y año',
                exact: true,
            });
            const yearBox = navigation.getByRole('combobox').nth(1);
            const nextBox = navigation.getByRole('button', {
                name: 'Ir al mes anterior',
            });
            const yearBounds = await yearBox.boundingBox();
            const navBounds = await nextBox.boundingBox();
            assert(
                yearBounds.x + yearBounds.width <= navBounds.x,
                'dropdowns must not overlap navigation',
            );
            assert.equal(
                await yearBox
                    .locator('[data-slot="select-value"]')
                    .evaluate((el) => el.scrollWidth <= el.clientWidth),
                true,
                'year must not be truncated',
            );
            await navigation.getByRole('combobox').first().click();
            await page
                .getByRole('option', { name: 'nov', exact: true })
                .click();
            assert.match(
                await navigation.getByRole('grid').getAttribute('aria-label'),
                /noviembre/,
            );
            await yearBox.click();
            await page
                .getByRole('option', { name: '2016', exact: true })
                .click();
            assert.match(
                await navigation.getByRole('grid').getAttribute('aria-label'),
                /2016/,
            );

            const range = page.getByRole('region', {
                name: 'Rango',
                exact: true,
            });
            await day(range, 5).click();
            await day(range, 9).click();
            assert.deepEqual(
                JSON.parse(await page.getByTestId('range').textContent()),
                { from: '2026-10-05', to: '2026-10-09' },
            );
            assert.equal(
                await range.locator('button[data-range-middle=true]').count(),
                3,
            );
            assert.equal(
                await range.locator('button[data-range-start=true]').count(),
                1,
            );
            const weekdays = page.getByRole('region', {
                name: 'Sin fines de semana',
                exact: true,
            });
            assert.equal(await day(weekdays, 18).isDisabled(), true);
            assert.equal(await day(weekdays, 21).isDisabled(), true);
            await day(weekdays, 19).click();
            await day(weekdays, 22).click();
            assert.deepEqual(
                JSON.parse(await page.getByTestId('range').textContent()),
                { from: '2026-10-22' },
            );

            await trigger().click();
            await day(popup(), 18).click();
            assert.deepEqual(await value(), { from: '2026-10-18', to: '' });
            assert.equal(await day(popup(), 17).isDisabled(), true);
            await day(popup(), 18).click();
            assert.deepEqual(await value(), {
                from: '2026-10-18',
                to: '2026-10-18',
            });
            await trigger().click();
            await page
                .getByRole('button', { name: 'Limpiar inicio', exact: true })
                .click();
            assert.deepEqual(await value(), { from: '', to: '2026-10-18' });
            assert.equal(await day(popup(), 19).isDisabled(), true);
            await page
                .getByRole('button', { name: /^Fin \(opcional\)/ })
                .click();
            await page
                .getByRole('button', { name: 'Limpiar fin', exact: true })
                .click();
            assert.deepEqual(await value(), { from: '', to: '' });
            await page
                .getByRole('button', { name: 'Listo', exact: true })
                .click();

            await load('?from=2026-10-05&to=2026-10-20&errors');
            assert.equal(await trigger().getAttribute('aria-invalid'), 'true');
            assert.equal(
                await trigger().getAttribute('aria-describedby'),
                'period-from-error period-to-error',
            );
            await trigger().click();
            assert.equal(await day(popup(), 21).isDisabled(), true);
            await page.screenshot({
                path: path.join(output, `${scenario.name}-range.png`),
                fullPage: true,
            });
            assert.equal(
                await page.evaluate(
                    () => document.documentElement.scrollWidth <= innerWidth,
                ),
                true,
                'no horizontal overflow',
            );
            await page.keyboard.press('Escape');
            await page
                .getByRole('button', { name: 'Año', exact: true })
                .click();
            assert.equal(
                await page
                    .getByRole('button', {
                        name: 'Años siguientes',
                        exact: true,
                    })
                    .isDisabled(),
                true,
            );
            await page
                .getByRole('button', { name: 'Seleccionar 2025', exact: true })
                .click();
            assert.equal(await page.getByTestId('year').textContent(), '2025');

            await page
                .getByRole('button', { name: 'Abrir modal', exact: true })
                .click();
            await page
                .getByRole('button', {
                    name: 'Período en modal (opcional)',
                    exact: true,
                })
                .click();
            await popup().getByRole('combobox').first().click();
            await page
                .getByRole('option', { name: 'oct', exact: true })
                .click();
            await day(popup(), 6).click();
            await day(popup(), 19).click();
            assert.equal(await page.getByRole('dialog').count(), 1);
            assert.equal(
                await page
                    .getByRole('button', {
                        name: 'Período en modal (opcional)',
                        exact: true,
                    })
                    .evaluate((el) => el === document.activeElement),
                true,
            );
            await page.keyboard.press('Escape');

            await load('?to=2026-10-20');
            await trigger().click();
            await day(popup(), 5).click();
            assert.deepEqual(await value(), {
                from: '2026-10-05',
                to: '2026-10-20',
            });
            await page
                .getByRole('button', { name: 'Listo', exact: true })
                .click();
            // Boundaries constrain navigation and adjacent-month day buttons.
            await load();
            await page
                .getByRole('button', { name: 'Nacimiento', exact: true })
                .click();
            let datePopup = page
                .locator('[data-radix-popper-content-wrapper]')
                .filter({ has: page.getByRole('grid') });
            assert.equal(
                await datePopup
                    .locator('[data-day="1945-12-31"] button:not(:disabled):not([aria-disabled=true])')
                    .count(),
                0,
            );
            assert.equal(
                await datePopup
                    .getByRole('button', { name: 'Ir al mes anterior' })
                    .isDisabled(),
                true,
            );
            await datePopup.getByRole('combobox').nth(1).click();
            const birthYears = await page.getByRole('option').allTextContents();
            assert.equal(birthYears.length, 81);
            assert.equal(birthYears[0], '1946');
            assert.equal(birthYears.at(-1), '2026');
            await page
                .getByRole('option', { name: '2026', exact: true })
                .click();
            await datePopup.getByRole('combobox').first().click();
            await page
                .getByRole('option', { name: 'oct', exact: true })
                .click();
            assert.equal(
                await datePopup
                    .locator('[data-day="2026-10-18"] button')
                    .isEnabled(),
                true,
            );
            assert.equal(
                await datePopup
                    .locator('[data-day="2026-10-19"] button')
                    .isDisabled(),
                true,
            );
            await page.keyboard.press('Escape');
            await page
                .getByRole('button', { name: 'Planificación', exact: true })
                .click();
            datePopup = page
                .locator('[data-radix-popper-content-wrapper]')
                .filter({ has: page.getByRole('grid') });
            assert.equal(
                await datePopup
                    .getByRole('button', { name: 'Ir al mes siguiente' })
                    .isDisabled(),
                true,
            );
            // December 2028 has no trailing January cell; switching to January at the lower bound checks outside days.
            await datePopup.getByRole('combobox').nth(1).click();
            const planningYears = await page
                .getByRole('option')
                .allTextContents();
            assert.equal(planningYears[0], '2016');
            assert.equal(planningYears.at(-1), '2028');
            await page.keyboard.press('Escape');
            await page.keyboard.press('Escape');
            await load(
                '?from=2010-01-01&to=2012-01-01&year=2010&birth=1940-01-01',
            );
            assert.equal(await page.getByTestId('year').textContent(), '2010');
            await trigger().click();
            assert.match(
                await popup().getByRole('grid').getAttribute('aria-label'),
                /enero.*2016/,
            );
            assert.deepEqual(await value(), {
                from: '2010-01-01',
                to: '2012-01-01',
            });
            await page.keyboard.press('Escape');
            await page
                .getByRole('button', { name: 'Año', exact: true })
                .click();
            const allowedYears = await page
                .getByRole('button', { name: /^Seleccionar \d{4}$/ })
                .allTextContents();
            assert.equal(allowedYears.length, 11);
            assert.equal(allowedYears[0], '2016');
            assert.equal(allowedYears.at(-1), '2026');
            await page.keyboard.press('Escape');
            await page
                .getByRole('button', { name: 'Nacimiento', exact: true })
                .click();
            datePopup = page
                .locator('[data-radix-popper-content-wrapper]')
                .filter({ has: page.getByRole('grid') });
            assert.match(
                await datePopup.getByRole('grid').getAttribute('aria-label'),
                /enero.*1946/,
            );
            assert.equal(
                await page.getByTestId('birth').textContent(),
                '1940-01-01',
            );
            await page.keyboard.press('Escape');
            await load('?disabled');
            assert.equal(await trigger().isDisabled(), true);
            console.log(
                `PASS ${scenario.name}: variants, dates, ranges, errors, keyboard, modal, years`,
            );
            await context.close();
        }
        assert.deepEqual(errors, [], 'no browser runtime errors');
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
