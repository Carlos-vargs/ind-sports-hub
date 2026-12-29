import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

// Static, UI-only build of the app for public demos. No Laravel needed.
export default defineConfig({
    root: path('.'),
    resolve: { alias: { '@': path('../resources/js') } },
    define: {
        'import.meta.env.VITE_DEMO_EMAIL': JSON.stringify('demo@ind-sports-hub.test'),
        'import.meta.env.VITE_DEMO_PASSWORD': JSON.stringify('demo-password'),
    },
    plugins: [tailwindcss(), react()],
    server: { fs: { allow: [path('..')] } },
    build: { outDir: path('../demo-dist'), emptyOutDir: true },
});
