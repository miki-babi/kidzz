import { describe, expect, it } from 'vitest';
import { createShadingBuilderStore } from '@/lib/shading/builder-store';

function createStore() {
    return createShadingBuilderStore({
        revision: 1,
        regions: [
            {
                key: 'body',
                name: 'Body',
                maskColor: '#010000',
                targetColor: '#ff0000',
                required: true,
                requiredCoverage: 0.8,
                colorTolerance: 40,
                hint: null,
                points: 10,
                sortOrder: 0,
                commands: [],
            },
        ],
    });
}

describe('shading builder store', () => {
    it('supports undo and redo for region commands', () => {
        const store = createStore();

        store.getState().addCommand('body', {
            type: 'polygon',
            points: [
                { x: 0, y: 0 },
                { x: 10, y: 0 },
                { x: 10, y: 10 },
            ],
        });

        expect(store.getState().regions[0]?.commands).toHaveLength(1);

        store.getState().undo();
        expect(store.getState().regions[0]?.commands).toHaveLength(0);

        store.getState().redo();
        expect(store.getState().regions[0]?.commands).toHaveLength(1);
    });

    it('truncates the redo branch after a new edit', () => {
        const store = createStore();
        store.getState().updateRegion('body', { name: 'First name' });
        store.getState().undo();

        expect(store.getState().future).toHaveLength(1);

        store.getState().updateRegion('body', { name: 'New branch' });

        expect(store.getState().future).toHaveLength(0);
        expect(store.getState().regions[0]?.name).toBe('New branch');
    });

    it('caps persisted undo history', () => {
        const store = createStore();

        for (let index = 0; index < 60; index += 1) {
            store.getState().updateRegion('body', { name: `Body ${index}` });
        }

        expect(store.getState().history).toHaveLength(50);
    });

    it('reorders regions and keeps stable sort values', () => {
        const store = createStore();
        store.getState().addRegion();
        const addedKey = store.getState().regions[1]?.key;

        expect(addedKey).toBeTruthy();

        store.getState().moveRegion(addedKey!, -1);

        expect(store.getState().regions[0]?.key).toBe(addedKey);
        expect(
            store.getState().regions.map((region) => region.sortOrder),
        ).toEqual([0, 1]);
    });
});
