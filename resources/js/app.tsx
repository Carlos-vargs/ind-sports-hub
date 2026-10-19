import { MaintenanceRedirect } from '@/components/status/maintenance-redirect';
import { OfflineGuard } from '@/components/status/offline-guard';
import '../css/app.css';
import './bones/registry';
import './bootstrap';

import { ThemeProvider } from '@/components/theme-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'Sistema Deportivo IND';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ThemeProvider>
                <TooltipProvider>
                    <App {...props} />
                    <OfflineGuard />
                    <MaintenanceRedirect />
                </TooltipProvider>
            </ThemeProvider>,
        );
    },
    progress: {
        color: '#f59b32',
    },
});
