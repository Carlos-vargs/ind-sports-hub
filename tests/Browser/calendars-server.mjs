import { createServer } from 'vite';

// Reuse the application's Vite configuration on a published Laradock port.
const server = await createServer({
    server: {
        host: '0.0.0.0',
        port: 3001,
        origin: 'http://localhost:3001',
        hmr: { host: 'localhost', port: 3001 },
    },
});
await server.listen();
server.printUrls();
