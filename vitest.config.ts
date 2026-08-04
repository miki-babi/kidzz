import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    root,
    resolve: {
        alias: {
            '@': path.resolve(root, './resources/js'),
        },
    },
    test: {
        environment: 'node',
        pool: 'vmForks',
        include: ['resources/js/**/*.test.ts'],
        exclude: ['resources/js/**/*.browser.test.ts', 'node_modules/**'],
    },
});
