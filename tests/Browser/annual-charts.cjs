const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-annual-charts';
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, headless: true, args: ['--no-sandbox'] });
    try {
        const page = await browser.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        for (const width of [375, 768, 1440]) for (const dark of [false, true]) for (const scenario of ['', 'empty', 'single']) {
            await page.setViewportSize({ width, height: 1000 });
            await page.goto(`${process.env.IND_TEST_ORIGIN || 'http://localhost:3001'}/tests/Browser/annual-charts.html?${scenario}${dark ? '&dark' : ''}`);
            await page.getByText('Estado de los atletas', { exact: true }).waitFor();
            await page.getByText('1 registros tienen cantidades de medallas sin completar.', { exact: false }).waitFor();
            if (scenario === 'empty') await page.getByText('No hay expedientes de atletas registrados para este período.', { exact: true }).waitFor();
            else { await page.locator('.recharts-surface').first().waitFor(); assert.equal(await page.locator('.recharts-surface').count(), 2); }
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
            assert.deepEqual(errors, []);
            await page.screenshot({ path: `${output}/${width}-${dark ? 'dark' : 'light'}-${scenario || 'data'}.png`, fullPage: true });
        }
        console.log('PASS: annual charts, zeros/unknown/single state/empty; 375/768/1440, light/dark; ' + output);
    } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
