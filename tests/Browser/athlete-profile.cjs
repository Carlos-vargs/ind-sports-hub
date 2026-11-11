const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
        headless: true,
        args: ['--no-sandbox'],
    });
    const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-athlete-profile';
    fs.mkdirSync(output, { recursive: true });
    try {
        for (const width of [375, 768, 1440])
            for (const colorScheme of ['light', 'dark']) {
                const context = await browser.newContext({
                    viewport: { width, height: 900 },
                    colorScheme,
                });
                await context.addInitScript(
                    (scheme) =>
                        localStorage.setItem('ind-sports-hub-theme', scheme),
                    colorScheme,
                );
                const page = await context.newPage();
                const errors = [];
                page.on('pageerror', (error) => errors.push(error.message));
                for (const query of ['', '?empty', '?editable']) {
                    await page.goto(
                        (process.env.IND_TEST_ORIGIN ||
                            'http://localhost:3001') +
                            '/tests/Browser/athlete-profile.html' +
                            query,
                    );
                    await page
                        .getByText('Trayectoria registrada', { exact: true })
                        .waitFor();
                    if (query !== '?empty') {
                        assert.equal(
                            await page
                                .getByRole('list', {
                                    name: 'Trayectoria deportiva por año',
                                })
                                .locator('article')
                                .count(),
                            3,
                        );
                        const row = page.getByRole('row').filter({
                            has: page.getByRole('rowheader', {
                                name: '2026',
                                exact: true,
                            }),
                        });
                        assert.deepEqual(
                            await row.getByRole('cell').allTextContents(),
                            ['3', '0', 'Sin registrar'],
                        );
                    }
                    assert.equal(
                        await page
                            .getByText('Identificación y documentos', {
                                exact: true,
                            })
                            .count(),
                        query === '?editable' ? 1 : 0,
                    );
                    assert.equal(
                        await page.evaluate(
                            () =>
                                document.documentElement.scrollWidth >
                                innerWidth,
                        ),
                        false,
                    );
                    assert.deepEqual(errors, []);
                    await page.screenshot({
                        path: path.join(
                            output,
                            `${width}-${colorScheme}${query.replace('?', '-')}.png`,
                        ),
                        fullPage: true,
                    });
                }
                await context.close();
            }
        const context = await browser.newContext({
            viewport: { width: 390, height: 900 },
        });
        const page = await context.newPage();
        await page.goto(
            (process.env.IND_TEST_ORIGIN || 'http://localhost:3001') +
                '/tests/Browser/athlete-profile.html?timeline',
        );
        const edit = page.getByRole('button', {
            name: 'Editar estado 2026',
            exact: true,
        });
        await edit.waitFor();
        assert.equal(await edit.count(), 1);
        await edit.click();
        await page.getByRole('dialog').waitFor();
        assert.equal(
            await page
                .getByRole('combobox', {
                    name: 'Estado del período',
                    exact: true,
                })
                .textContent(),
            'Activo',
        );
        await page.keyboard.press('Escape');
        assert.equal(await page.getByRole('dialog').count(), 0);
        await context.close();
        console.log(
            'PASS: profile, empty and document access at 375/768/1440, light/dark',
        );
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exit(1);
});
