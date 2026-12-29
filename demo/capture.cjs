// Regenerates demo/public/fixtures.json and ziggy.js from a running app
// seeded ONLY with demo data: NODE_PATH=<dir with playwright> node demo/capture.cjs
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const base = process.env.DEMO_SOURCE_URL || 'http://localhost:8001';
const pages = {};
const json = {};
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
const keyOf = (href) => {
    const url = new URL(href, base);
    url.searchParams.sort();
    return url.pathname + url.search;
};

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const initial = () => page.evaluate(() => JSON.parse(document.getElementById('app').dataset.page));

    await page.goto(base + '/login');
    pages['/login'] = { ...(await initial()), url: '/login' };
    const version = pages['/login'].version;
    const ziggy = await page.evaluate(() =>
        [...document.scripts].find((s) => s.textContent.includes('const Ziggy'))?.textContent,
    );
    await page.fill('input[type=email]', 'demo@ind-sports-hub.test');
    await page.fill('input[type=password]', 'demo-password');
    await Promise.all([page.waitForURL('**/dashboard'), page.click('button[type=submit]')]);

    const capture = async (target) => {
        const key = keyOf(target);
        if (pages[key]) return pages[key];
        const response = await page.request.get(base + key, {
            headers: { 'X-Inertia': 'true', 'X-Inertia-Version': version, 'X-Requested-With': 'XMLHttpRequest' },
        });
        if (response.status() !== 200 || !response.headers()['x-inertia']) return null;
        return (pages[key] = { ...(await response.json()), url: key });
    };

    const fixed = [
        '/dashboard', '/federations', '/federations/create', '/athletes', '/competitions', '/competitions/create',
        '/budget', '/budget/create', '/budget/requests', '/reports', '/admin/users', '/admin/users/create',
        '/admin/roles', '/admin/roles/create', '/profile',
    ];
    for (const target of fixed) await capture(target);
    for (const id of range(8)) {
        for (const suffix of ['', '/edit', '/annual-report', '/teams', '/athletes/create', '/bank-accounts']) {
            await capture(`/federations/${id}${suffix}`);
        }
    }
    for (const id of range(20)) await capture(`/admin/users/${id}/edit`);
    for (const id of range(8)) await capture(`/admin/roles/${id}/edit`);
    for (const id of range(25)) await capture(`/budget/${id}`);

    // Athletes and competitions live under ids we try in order.
    for (const id of range(130)) {
        for (let federation = 1; federation <= 8; federation++) {
            if (await capture(`/federations/${federation}/athletes/${id}`)) break;
        }
    }
    const competitions = [];
    for (const id of range(60)) {
        if (await capture(`/competitions/${id}`)) {
            competitions.push(id);
            await capture(`/competitions/${id}/edit`);
        }
    }

    // Tabs are server-driven, so each one is its own page.
    const tabs = [
        [/^\/competitions\/\d+$/, ['general', 'participants', 'results', 'expenses', 'documents']],
        [/^\/federations\/\d+$/, ['athletes', 'teams', 'catalogs']],
        [/^\/budget\/\d+$/, ['document', 'history', 'breakdown']],
    ];
    for (const key of Object.keys(pages)) {
        for (const [pattern, names] of tabs) {
            if (pattern.test(key)) for (const tab of names) await capture(`${key}?tab=${tab}`);
        }
    }

    // Follow pagination links found in the captured props.
    for (let pending = true; pending; ) {
        pending = false;
        const links = JSON.stringify(pages).replaceAll('\\/', '/').match(/[^"]*\?[^"]*page=\d+[^"]*/g) ?? [];
        for (const link of new Set(links)) {
            const url = new URL(link.replace(/\\u0026/g, '&'), base);
            if (url.origin === new URL(base).origin && !pages[keyOf(url.href)]) {
                pending = Boolean(await capture(url.href)) || pending;
            }
        }
    }

    // Record the JSON that competition tabs request on demand.
    page.on('response', async (response) => {
        const headers = response.headers();
        if (response.ok() && !headers['x-inertia'] && headers['content-type']?.includes('application/json')) {
            json[keyOf(response.url())] = await response.json().catch(() => null);
        }
    });
    for (const id of competitions) {
        for (const tab of ['participants', 'results', 'expenses', 'documents']) {
            await page.goto(`${base}/competitions/${id}?tab=${tab}`, { waitUntil: 'networkidle' });
        }
    }
    await browser.close();

    const origin = JSON.stringify(base).slice(1, -1);
    const output = JSON.stringify({ pages, json })
        .replaceAll(origin.replaceAll('/', '\\\\/'), '')
        .replaceAll(origin.replaceAll('/', '\\/'), '')
        .replaceAll(origin, '');
    fs.writeFileSync(path.join(__dirname, 'public/fixtures.json'), output);
    fs.writeFileSync(
        path.join(__dirname, 'public/ziggy.js'),
        ziggy.replaceAll(base.replaceAll('/', '\\/'), '').replace(/"port":\d+/, '"port":null') +
            '\nZiggy.url = location.origin;\n',
    );
    console.log('pages', Object.keys(pages).length, 'json', Object.keys(json).length, 'bytes', output.length);
})().catch((error) => {
    console.error(error);
    process.exit(1);
});
