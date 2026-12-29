import { spawn } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

async function main() {
    // Use an isolated, already authenticated Chrome profile; never persist cookies here.
    let endpoint = process.env.BONEYARD_CDP;
    if (!endpoint) {
        throw new Error(
            'Set BONEYARD_CDP to an authenticated, isolated Chrome CDP endpoint.',
        );
    }
    if (endpoint.includes('host.docker.internal')) {
        endpoint = endpoint.replace(
            'host.docker.internal',
            (await lookup('host.docker.internal')).address,
        );
    }
    const require = createRequire(import.meta.url);
    const directory = dirname(require.resolve('boneyard-js/package.json'));
    const playwright = createRequire(join(directory, 'package.json'))(
        'playwright',
    );
    const browser = await playwright.chromium.connectOverCDP(endpoint);
    const context = browser.contexts()[0];
    // Boneyard 1.10 also discovers force-mounted, hidden Radix panels. Exclude
    // only those capture markers so a later hidden capture cannot overwrite valid bones.
    await context.addInitScript(() => {
        new MutationObserver(() => {
            if (!window.__BONEYARD_BUILD) return;
            document.querySelectorAll('[data-boneyard]').forEach((element) => {
                if (element.closest('[data-state="inactive"]'))
                    element.removeAttribute('data-boneyard');
            });
        }).observe(document, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['data-boneyard'],
        });
    });
    const config = JSON.parse(readFileSync('boneyard.config.json', 'utf8'));
    const { installCaptureFixtures } =
        await import('./competition-bones-fixtures.mjs');
    const dispose = await installCaptureFixtures(context, config.url);
    try {
        const capture = spawn(
            process.execPath,
            [
                join(directory, 'bin/cli.js'),
                'build',
                ...config.routes.map(
                    (route) => new URL(route, config.url).href,
                ),
                '--cdp',
                endpoint,
                '--force',
            ],
            { stdio: ['ignore', 'pipe', 'pipe'] },
        );
        const log = (data) =>
            process.stdout.write(
                data
                    .toString()
                    .replace(/cookie:.*$/gim, 'cookie: [redacted]')
                    .replace(
                        /(?:ws|http):\/\/[^\s]*\/devtools\/browser\/[^\s]*/g,
                        '[isolated CDP]',
                    ),
            );
        capture.stdout.on('data', log);
        capture.stderr.on('data', log);
        const status = await new Promise((resolve, reject) => {
            capture.on('exit', resolve);
            capture.on('error', reject);
        });
        process.exitCode = status ?? 1;
        if (process.exitCode === 0) {
            for (const name of [
                'general',
                'participants',
                'results',
                'expenses',
                'documents',
            ]) {
                const capture = JSON.parse(
                    readFileSync(
                        `resources/js/bones/competition-${name}.bones.json`,
                        'utf8',
                    ),
                );
                for (const width of config.breakpoints) {
                    const result = capture.breakpoints[width];
                    if (!result?.height || !result.bones?.length)
                        throw new Error(`Empty capture: ${name} at ${width}px`);
                }
            }
        }
    } finally {
        await dispose();
        await browser.close();
    }
}
main().catch((error) => {
    console.error(
        error.message
            .split('\n')[0]
            .replace(
                /(?:ws|http):\/\/[^\s]*\/devtools\/browser\/[^\s]*/g,
                '[isolated CDP]',
            ),
    );
    process.exitCode = 1;
});
