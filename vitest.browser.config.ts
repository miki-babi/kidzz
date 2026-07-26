import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    root,
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(root, './resources/js'),
        },
    },
    test: {
        include: ['resources/js/**/*.browser.test.ts'],
        browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
        },
    },
});
