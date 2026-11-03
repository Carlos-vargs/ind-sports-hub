// Production assets with synthetic accounts. No real users are modified.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const shared = require('./competition-calendar.fixture.json');
const origin = process.env.IND_TEST_BASE_URL || 'http://ind-sports-hub.test';
const output = process.env.IND_SCREENSHOT_DIR || '/tmp/ind-admin-management';
const roleOptions = [{ id: 1, name: 'Administrador' }, { id: 2, name: 'Consulta' }];
const federations = [{ id: 1, name: 'Federación ficticia' }];
let blocked = false;
let historyFails = false;
let statusWrites = 0;
let canBlock = true;
function payload(url, errors = {}) {
    const u = new URL(url);
    const isUsers = u.pathname === '/admin/users';
    const filters = Object.fromEntries(u.searchParams.entries());
    delete filters.page;
    const empty = filters.q === 'sin resultados';
    const page = Number(u.searchParams.get('page') || 1);
    const common = { ...shared, errors, auth: { ...shared.auth, user: { ...shared.auth.user, id: 1 }, permissions: { ...shared.auth.permissions, viewUsers: true, createUsers: true, updateUsers: true, manageRoles: true, blockUsers: canBlock } } };
    const pagination = { current_page: page, last_page: 2, prev_page_url: page === 2 ? u.pathname + '?page=1' : null, next_page_url: page === 1 ? u.pathname + '?' + new URLSearchParams({ ...filters, page: '2' }) : null };
    return { component: isUsers ? 'Admin/Users/Index' : 'Admin/Roles/Index', props: { ...common, filters, ...(isUsers ? {
        users: { ...pagination, data: empty ? [] : [
            { id: 1, name: 'Administrador ficticio', email: 'admin@example.test', department: null, blocked_at: null, roles: ['Administrador'], direct_permissions_count: 0 },
            { id: 2, name: 'Usuario de demostración con nombre extenso', email: 'consulta@example.test', department: null, blocked_at: blocked ? '2026-11-03T00:00:00Z' : null, roles: ['Consulta'], direct_permissions_count: 2 },
        ] },
        counts: empty ? { total: 0, enabled: 0, blocked: 0, without_role: 0 } : { total: 20, enabled: blocked ? 19 : 20, blocked: blocked ? 1 : 0, without_role: 3 }, roles: roleOptions, federations,
    } : {
        roles: { ...pagination, data: empty ? [] : roleOptions.map(role => ({ ...role, users_count: 5, permissions_count: 8 })) },
        counts: { total: empty ? 0 : 2, assigned: empty ? 0 : 2, unassigned: 0, permissions: 25 },
        permissions: [{ id: 1, name: 'users.view', label: 'Consultar usuarios' }],
    }) }, url: u.pathname + u.search, version: null, clearHistory: false, encryptHistory: false };
}
(async () => {
    fs.mkdirSync(output, { recursive: true });
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, headless: true, args: ['--no-sandbox'] });
    try {
        const context = await browser.newContext();
        const page = await context.newPage();
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', error => { errors.push(error.message); console.error('PAGE ERROR', error.message); });
        page.on('requestfailed', req => console.error('REQUEST FAILED', req.url(), req.failure()));
        const html = await (await context.request.get(origin)).text();
        assert(html.includes('data-page='));
        await page.route(origin + '/build/**', async route => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/logo-ind.png', async route => route.fulfill({ response: await route.fetch() }));
        await page.route(origin + '/admin/**', async route => {
            const req = route.request();
            const u = new URL(req.url());
            if (u.pathname.endsWith('/status-history')) {
                if (historyFails) return route.fulfill({ status: 503, json: { message: 'Fallo ficticio' } });
                return route.fulfill({ json: { current_page: 1, last_page: 1, data: [{ id: 1, action: 'blocked', actor: 'Administrador ficticio', reason: 'Revisión de acceso', created_at: '2026-11-03T00:00:00.000000Z' }] } });
            }
            let data;
            if (req.method() === 'PATCH') {
                const body = req.postDataJSON();
                assert.equal(typeof body.blocked, 'boolean');
                data = payload(origin + '/admin/users', body.blocked && !body.reason.trim() ? { reason: 'El motivo es obligatorio.' } : {});
                if (!Object.keys(data.props.errors).length) {
                    blocked = body.blocked; statusWrites++;
                    data = payload(origin + '/admin/users');
                }
            } else data = payload(req.url());
            if (req.headers()['x-inertia']) return route.fulfill({ headers: { 'x-inertia': 'true' }, json: data });
            return route.fulfill({ contentType: 'text/html', body: html.replace(/data-page="[^"]*"/, 'data-page="' + JSON.stringify(data).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"') });
        });
        for (const module of ['users', 'roles']) for (const width of [375, 768, 1440]) for (const theme of ['light', 'dark']) for (const accountBlocked of (module === 'users' ? [false, true] : [false])) {
            blocked = accountBlocked;
            await page.setViewportSize({ width, height: 1000 });
            await page.addInitScript(theme => localStorage.setItem('ind-sports-hub-theme', theme), theme);
            await page.goto(origin + '/admin/' + module);
            const summary = page.getByRole('region', { name: module === 'users' ? 'Resumen de usuarios' : 'Resumen de roles' });
            try { await summary.waitFor(); } catch (error) { console.error(await page.locator('body').innerText()); await page.screenshot({ path: output + '/failure.png' }); throw error; }
            await page.evaluate(() => document.fonts.ready);
            const cells = await summary.getByRole('group').evaluateAll(groups => groups.map(group => ({ top: group.getBoundingClientRect().top, height: group.getBoundingClientRect().height, font: getComputedStyle(group.children[1].children[0]).fontSize })));
            assert.equal(cells.length, 4);
            assert(cells.every(cell => cell.height >= 121 && cell.font === '18px'));
            for (const cell of cells) assert(cells.filter(other => other.top === cell.top).every(other => other.height === cell.height));
            if (width === 1440) assert(cells.every(cell => cell.height === 121));
            assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), module + ' overflow ' + width);
            if (module === 'users') {
                const listing = page.getByRole('region', { name: 'Listado de usuarios' });
                assert.equal(await listing.locator('[data-slot="badge"][data-variant="success"]').count(), accountBlocked ? 1 : 2);
                assert.equal(await listing.locator('[data-slot="badge"][data-variant="danger"]').count(), accountBlocked ? 1 : 0);
                assert.equal(await listing.locator('[data-slot="badge"][data-variant="secondary"]').count(), 2);
                const actions = listing.locator('a[aria-label], button[aria-label]');
                const sizes = await actions.evaluateAll(buttons => buttons.map(button => ({ width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height, text: button.textContent.trim(), icons: button.querySelectorAll('svg').length, label: button.getAttribute('aria-label') })));
                assert(sizes.length === 6 && sizes.every(button => button.width === button.height && button.width === 28 && button.text === '' && button.icons === 1 && button.label), JSON.stringify(sizes));
                const edit = listing.getByRole('link', { name: 'Editar usuario', exact: true }).last();
                await edit.focus();
                await page.getByRole('tooltip', { name: 'Editar usuario', exact: true }).waitFor();
                await edit.press('Tab');
                const action = listing.getByRole('button', { name: accountBlocked ? 'Reactivar' : 'Bloquear', exact: true }).last();
                assert(await action.evaluate(button => button === document.activeElement));
                await page.getByRole('tooltip', { name: accountBlocked ? 'Reactivar cuenta' : 'Bloquear cuenta', exact: true }).waitFor();
                await action.press('Enter');
                await page.getByRole('dialog').getByRole('heading', { name: accountBlocked ? 'Reactivar cuenta' : 'Bloquear cuenta', exact: true }).waitFor();
                await page.getByRole('dialog').press('Escape');
                await page.getByRole('dialog').waitFor({ state: 'hidden' });
                await listing.getByRole('button', { name: 'Historial', exact: true }).last().hover();
                await page.getByRole('tooltip', { name: 'Historial de cuenta', exact: true }).waitFor();
                await page.mouse.move(0, 0);
            }
            await page.screenshot({ path: output + '/' + module + '-' + width + '-' + theme + (accountBlocked ? '-blocked' : '') + '.png', fullPage: true });
            console.log(module, width, theme, 'PASS');
        }
        blocked = false;
        await page.goto(origin + '/admin/users');
        await page.getByLabel('Nombre o correo').fill('consulta');
        await page.getByLabel('Estado', { exact: true }).click();
        await page.getByRole('option', { name: 'Habilitados', exact: true }).click();
        await page.getByRole('button', { name: 'Consultar', exact: true }).click();
        await page.waitForURL('**/admin/users?**');
        assert(new URL(page.url()).searchParams.get('state') === 'enabled');
        await page.getByRole('link', { name: 'Siguiente', exact: true }).click();
        await page.waitForURL('**page=2');
        assert(new URL(page.url()).searchParams.get('q') === 'consulta');
        await page.getByRole('button', { name: 'Limpiar', exact: true }).click();
        await page.waitForURL(origin + '/admin/users');
        assert.equal(await page.getByLabel('Nombre o correo').inputValue(), '');
        assert(await page.getByRole('button', { name: 'Bloquear', exact: true }).first().isDisabled());
        await page.getByRole('button', { name: 'Bloquear', exact: true }).last().click();
        const dialog = page.getByRole('dialog');
        await dialog.getByRole('button', { name: 'Bloquear cuenta', exact: true }).click();
        await dialog.getByText('El motivo es obligatorio.').waitFor();
        await dialog.getByLabel('Motivo del bloqueo').fill('Revisión de acceso');
        await dialog.getByRole('button', { name: 'Bloquear cuenta', exact: true }).click();
        await page.getByRole('button', { name: 'Reactivar', exact: true }).waitFor();
        assert.equal(blocked, true);
        await page.getByRole('button', { name: 'Reactivar', exact: true }).click();
        await dialog.getByRole('button', { name: 'Reactivar cuenta', exact: true }).click();
        await dialog.waitFor({ state: 'hidden' });
        assert.equal(blocked, false); assert.equal(statusWrites, 2);
        historyFails = true;
        await page.getByRole('button', { name: 'Historial', exact: true }).last().click();
        await dialog.getByText('No se pudo cargar el historial.').waitFor();
        historyFails = false;
        await dialog.getByRole('button', { name: 'Reintentar' }).click();
        await dialog.getByText('Revisión de acceso', { exact: true }).waitFor();
        await dialog.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        canBlock = false;
        await page.goto(origin + '/admin/users');
        assert.equal(await page.getByRole('button', { name: 'Bloquear', exact: true }).count(), 0);
        assert.equal(await page.getByRole('button', { name: 'Historial', exact: true }).count(), 0);
        for (const module of ['users', 'roles']) {
            await page.goto(origin + '/admin/' + module + '?q=sin+resultados');
            await page.getByText(module === 'users' ? 'No hay usuarios que coincidan. Prueba otros filtros o limpia la búsqueda.' : 'No hay roles que coincidan. Prueba otros filtros o limpia la búsqueda.').waitFor();
        }
        assert.deepEqual(errors, []);
        console.log('PASS: traffic-light states, icon actions, tooltips, keyboard focus and dialogs, summary dimensions/themes, filters, pagination, empty results, account actions, history retry, permissions, keyboard, no JS errors');
    } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
