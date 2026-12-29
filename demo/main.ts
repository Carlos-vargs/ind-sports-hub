// Serves the captured fixtures in place of the Laravel backend.
import axios, { type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

type Page = { component: string; props: Record<string, unknown>; url: string; version: string };
type Fixtures = { pages: Record<string, Page>; json: Record<string, unknown> };

const fixtures: Fixtures = await (await fetch('/fixtures.json')).json();
const SESSION = 'demo-session';
const signedIn = () => sessionStorage.getItem(SESSION) === '1';

const keyOf = (href: string, params?: Record<string, unknown>) => {
    const url = new URL(href, location.origin);
    for (const [name, value] of Object.entries(params ?? {})) {
        if (value != null) url.searchParams.set(name, String(value));
    }
    for (const [name, value] of [...url.searchParams]) {
        if (value === '') url.searchParams.delete(name);
    }
    url.searchParams.sort();
    const query = url.searchParams.toString();
    return url.pathname + (query ? `?${query}` : '');
};
// Unknown query strings (filters) fall back to the unfiltered capture.
const lookup = <T>(table: Record<string, T>, key: string): T | undefined => table[key] ?? table[key.split('?')[0]];

const notice = (message: string) => {
    const box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.textContent = message;
    box.style.cssText =
        'position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:200;padding:10px 16px;border-radius:8px;background:#1c1917;color:#fff;font:14px sans-serif;max-width:90vw';
    document.body.append(box);
    setTimeout(() => box.remove(), 3500);
};

const pageFor = (key: string): Page => {
    if (!signedIn()) return { ...fixtures.pages['/login'], url: '/login' };
    if (key === '/' || key === '/login') return fixtures.pages['/dashboard'];
    const page = lookup(fixtures.pages, key);
    if (page) return { ...page, url: key };
    notice('Esta pantalla no está incluida en la demo.');
    return fixtures.pages['/dashboard'];
};

let current = pageFor(keyOf(location.href));

const respond = (config: InternalAxiosRequestConfig, data: unknown, inertia = false): AxiosResponse => ({
    config,
    data,
    status: 200,
    statusText: 'OK',
    headers: inertia ? { 'x-inertia': 'true' } : {},
});

axios.defaults.adapter = async (config) => {
    const key = keyOf(config.url ?? '/', config.params);
    const method = (config.method ?? 'get').toLowerCase();
    const inertia = Boolean(config.headers['X-Inertia']);

    if (method !== 'get') {
        if (key === '/login') sessionStorage.setItem(SESSION, '1');
        else if (key === '/logout') sessionStorage.removeItem(SESSION);
        else notice('Demo de solo lectura: los cambios no se guardan.');
        if (key === '/login' || key === '/logout') current = pageFor('/');
        return respond(config, current, true);
    }
    if (inertia) {
        current = pageFor(key);
        return respond(config, current, true);
    }
    return respond(config, lookup(fixtures.json, key) ?? { data: [] });
};

const nativeFetch = window.fetch.bind(window);
window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, location.origin);
    if (url.origin !== location.origin) return nativeFetch(input, init);
    if (url.pathname === '/connection-check') return new Response(null, { status: 204 });
    return Response.json(lookup(fixtures.json, keyOf(url.href)) ?? { data: [], total: 0, next_page_url: null });
};

// Server-generated files have no backend here.
document.addEventListener(
    'click',
    (event) => {
        const link = (event.target as Element).closest?.('a[href]');
        if (link && /\/(pdf|excel|print|template|documents)(\/|\?|$)/.test(link.getAttribute('href') ?? '')) {
            event.preventDefault();
            event.stopPropagation();
            notice('Las descargas no están disponibles en la demo.');
        }
    },
    true,
);

document.getElementById('app')!.dataset.page = JSON.stringify(current);
history.replaceState(history.state, '', current.url);
await import('../resources/js/app');
