const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-status-browser';
fs.mkdirSync(output, { recursive: true });
(async () => {
    const browser = await chromium.launch({
        executablePath: process.env.CHROMIUM_EXECUTABLE_PATH,
        headless: true,
        args: ['--no-sandbox'],
    });
    try {
        const context = await browser.newContext({
            viewport: { width: 1366, height: 900 },
        });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        for (const variant of [
            'not-found',
            'maintenance',
            'disabled',
            'forbidden',
            'offline',
        ]) {
            const res = await page.goto(base + '/dev/status/' + variant);
            assert.equal(res.status(), 200);
            await page.locator('h2').waitFor();
            assert(await page.locator('h2').innerText());
        }
        await page.goto(base + '/dev/status/maintenance');
        await page.locator('h2').waitFor();
        await page.screenshot({ path: output + '/maintenance-desktop.png' });
        await page.setViewportSize({ width: 390, height: 844 });
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.evaluate(() =>
            localStorage.setItem('ind-sports-hub-theme', 'dark'),
        );
        await page.reload();
        await page.locator('h2').waitFor();
        assert(
            await page.evaluate(() =>
                document.documentElement.classList.contains('dark'),
            ),
        );
        assert(
            await page.evaluate(
                () => document.documentElement.scrollWidth <= window.innerWidth,
            ),
        );
        await page.screenshot({
            path: output + '/maintenance-mobile-dark.png',
        });
        await page.goto(base + '/dev/status/disabled?presentation=block');
        await page
            .getByRole('heading', { name: 'Funcionalidad no habilitada' })
            .waitFor();
        // Pre-rendered maintenance responses trigger a safe GET reload instead of an Inertia error modal.
        let reloads = 0;
        page.on('request', (request) => {
            if (
                request.isNavigationRequest() &&
                request.url().includes('/dev/status/disabled')
            )
                reloads++;
        });
        await page.route('**/login', (route) =>
            route.fulfill({
                status: 503,
                contentType: 'text/html',
                body: '<meta name="ind-maintenance" content="true"><h1>Mantenimiento</h1>',
            }),
        );
        await Promise.all([
            page.waitForEvent('load'),
            page.getByRole('link', { name: 'Ir al inicio de sesión' }).click(),
        ]);
        assert.equal(reloads, 1);
        await page.unroute('**/login');
        const missing = await page.goto(base + '/missing-status-check');
        assert.equal(missing.status(), 404);
        await page
            .getByRole('heading', { name: 'Página no encontrada' })
            .waitFor();
        await page.goto(base + '/login');
        await page.locator('input[type=email]').fill('offline@example.test');
        await page.locator('input[type=password]').fill('unsent-demo-value');
        await page.locator('input[type=email]').focus();
        let posts = 0;
        page.on('request', (request) => {
            if (request.method() === 'POST') posts++;
        });
        await context.setOffline(true);
        await page.getByRole('dialog').waitFor();
        assert.equal(
            await page.locator('input[type=email]').inputValue(),
            'offline@example.test',
        );
        await page.keyboard.press('Escape');
        assert(await page.getByRole('dialog').isVisible());
        await page.getByRole('button', { name: 'Reintentar conexión' }).click();
        await page
            .getByRole('status')
            .filter({ hasText: 'No pudimos conectar' })
            .waitFor();
        await page.screenshot({ path: output + '/offline-mobile-dark.png' });
        await context.setOffline(false);
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        assert.equal(
            await page.locator('input[type=email]').inputValue(),
            'offline@example.test',
        );
        assert.equal(
            await page.locator('input[type=password]').inputValue(),
            'unsent-demo-value',
        );
        assert.equal(
            await page.evaluate(() => document.activeElement.type),
            'email',
        );
        assert.equal(posts, 0);
        // A reachable server returning HTTP 503 is not a network disconnection.
        await context.setOffline(true);
        await page.getByRole('dialog').waitFor();
        await page.route('**/connection-check', (route) =>
            route.fulfill({ status: 503, body: 'maintenance' }),
        );
        await context.setOffline(false);
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        assert.equal(posts, 0);
        assert.deepEqual(errors, []);
        console.log(
            'PASS: five previews, real 404, mobile/dark, no overflow, offline preservation, focus restoration, Escape containment, recovery, HTTP 503 distinction, no POST replay, no JS errors.',
        );
    } finally {
        await browser.close();
    }
})().catch((error) => {
    console.error(error);
    process.exit(1);
});
