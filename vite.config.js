import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { boneyardPlugin } from 'boneyard-js/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        origin: 'http://ind-sports-hub.test:5173',
        cors: {
            origin: 'http://ind-sports-hub.test',
        },
        hmr: {
            host: 'ind-sports-hub.test',
            port: 5173,
        },
    },
    plugins: [
        ...(process.env.BONEYARD_CDP
            ? [boneyardPlugin({ cdp: process.env.BONEYARD_CDP })]
            : []),
        tailwindcss(),
        laravel({
            input: 'resources/js/app.tsx',
            refresh: true,
        }),
        react(),
    ],
});
