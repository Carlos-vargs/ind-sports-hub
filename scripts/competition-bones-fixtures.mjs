// Capture-only data uses the actual authenticated page and its actual components.
// Nothing is seeded or exposed through a production endpoint.
export async function installCaptureFixtures(context, origin) {
    const prefix = new URL('/competitions/4', origin).href;
    const routes = [];
    async function install(pattern, handler) {
        await context.route(pattern, handler);
        routes.push([pattern, handler]);
    }
    // Fulfilled HTML has an unknown address space in Chrome. Fetch its same-origin
    // assets through the same authenticated capture context to avoid local-network
    // restrictions without changing the application or browser security settings.
    await install(origin + '/build/**', async (route) => {
        const url = route.request().url();
        try {
            const response = await route.fetch({
                url: process.env.BONEYARD_UPSTREAM
                    ? url.replace(origin, process.env.BONEYARD_UPSTREAM)
                    : url,
                headers: {
                    ...route.request().headers(),
                    host: new URL(origin).host,
                },
            });
            await route.fulfill({ response });
        } catch {
            await route.fulfill({
                status: 503,
                body: 'Capture asset unavailable.',
            });
        }
    });
    await install(prefix + '/participation/participants?**', (route) =>
        route.fulfill({
            json: {
                data: Array.from({ length: 6 }, (_, i) => ({
                    id: 9000 + i,
                    name: `Atleta de demostración ${i + 1}`,
                    athlete_id: 9000 + i,
                    person_id: null,
                    category: 'Categoría ficticia',
                    discipline: 'Disciplina ficticia',
                    affiliation: null,
                    role: 'athlete',
                    status: 'called',
                    entries: [
                        {
                            id: 9400 + i,
                            trial_id: 9100,
                            name: 'Prueba ficticia 1',
                            category: 'Categoría ficticia',
                            modality: null,
                            participation_kind: 'individual',
                            has_results: i === 0,
                        },
                    ],
                })),
                total: 6,
                current_page: 1,
                last_page: 1,
            },
        }),
    );
    await install(prefix + '/participation/trials?**', (route) =>
        route.fulfill({
            json: {
                data: Array.from({ length: 3 }, (_, i) => ({
                    id: 9100 + i,
                    name: `Prueba ficticia ${i + 1}`,
                    participation_kind: 'individual',
                    category: { id: 1, name: 'Categoría ficticia' },
                    modality: null,
                    entries_count: 3,
                    results_count: 2,
                })),
                total: 3,
                current_page: 1,
                last_page: 1,
            },
        }),
    );
    await install(prefix + '/expenses?**', (route) =>
        route.fulfill({
            json: {
                expenses: {
                    data: [
                        {
                            id: 9200,
                            concept: 'Transporte ficticio',
                            amount: '100.00',
                            currency: 'NIO',
                            kind: 'executed',
                            notes: null,
                            budget_allocation_id: null,
                            funding_status: 'pending',
                            lock_version: 0,
                            voided_at: null,
                            allocation: null,
                        },
                    ],
                    total: 1,
                    current_page: 1,
                    last_page: 1,
                },
                allocations: [],
                totals: { executed_NIO: '100.00', planned_NIO: '150.00' },
                fundingTotals: { pending_NIO: '100.00' },
                budgetRequestKey: '00000000-0000-4000-8000-000000000001',
                requestable: [{ currency: 'NIO', amount: '150.00', count: 2 }],
                budgetRequests: [],
            },
        }),
    );
    await install(prefix + '?**', async (route) => {
        if (!route.request().isNavigationRequest()) return route.continue();
        let response;
        try {
            const url = route.request().url();
            response = await route.fetch({
                url: process.env.BONEYARD_UPSTREAM
                    ? url.replace(origin, process.env.BONEYARD_UPSTREAM)
                    : url,
                headers: {
                    ...route.request().headers(),
                    host: new URL(origin).host,
                },
            });
        } catch {
            return route.fulfill({
                status: 503,
                contentType: 'text/plain',
                body: 'Capture upstream unavailable.',
            });
        }
        const html = await response.text();
        const match = html.match(/data-page="([^"]*)"/);
        if (response.status() !== 200 || !match)
            return route.fulfill({ response });
        const decode = (value) =>
            value
                .replace(/&quot;/g, '"')
                .replace(/&#039;/g, "'")
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&amp;/g, '&');
        const page = JSON.parse(decode(match[1]));
        page.props.documents = [1, 2].map((id) => ({
            id: 9300 + id,
            type: null,
            name: `Documento ficticio ${id}.pdf`,
            size: 20480,
            mime_type: 'application/pdf',
            url: prefix + '/documents/' + (9300 + id),
        }));
        page.props.competition.planning_notes =
            'Notas ficticias de planificación.';
        page.props.competition.results = null;
        page.props.changes = [];
        const encoded = JSON.stringify(page)
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/'/g, '&#039;');
        await route.fulfill({
            response,
            body: html.replace(match[0], `data-page="${encoded}"`),
        });
    });
    return async () => {
        for (const [pattern, handler] of routes)
            await context.unroute(pattern, handler);
    };
}
