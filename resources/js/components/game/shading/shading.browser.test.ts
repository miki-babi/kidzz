import '@/i18n';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { ShadingGameLazy } from '@/components/game/shading/ShadingGameLazy';
import { sampleShadingDefinition } from '@/lib/shading/sample-definition';

describe('shading game runtime', () => {
    it('mounts the client-only canvas with accessible controls', async () => {
        const screen = await render(
            createElement(ShadingGameLazy, {
                definition: sampleShadingDefinition,
                preview: true,
            }),
        );

        await expect
            .element(
                screen.getByRole('application', {
                    name: /shading canvas/i,
                }),
            )
            .toBeVisible();
        await expect
            .element(screen.getByRole('button', { name: 'Check' }))
            .toBeVisible();
        await expect
            .element(
                screen.getByRole('group', {
                    name: 'Drawing tools',
                }),
            )
            .toBeVisible();
    });
});
