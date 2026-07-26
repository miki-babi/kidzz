import type { ShadingDefinition } from '@/types/shading';

function svgDataUrl(svg: string): string {
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const artworkUrl = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="white"/>
  <path d="M0 32H64" fill="none" stroke="#172033" stroke-width="1.5"/>
  <circle cx="49" cy="13" r="6" fill="none" stroke="#172033" stroke-width="1.5"/>
  <path d="M6 31L19 18L31 31M24 31L39 15L56 31" fill="none" stroke="#172033" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M0 48C10 42 20 54 32 47C43 41 53 51 64 45" fill="none" stroke="#172033" stroke-width="1.5"/>
  <path d="M13 55V46M10 49L13 46L16 49M48 58V48M45 51L48 48L51 51" fill="none" stroke="#172033" stroke-width="1.5" stroke-linecap="round"/>
</svg>`);

const maskUrl = svgDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" shape-rendering="crispEdges">
  <rect x="0" y="0" width="64" height="32" fill="#010000"/>
  <rect x="0" y="32" width="64" height="32" fill="#000100"/>
</svg>`);

export const sampleShadingDefinition: ShadingDefinition = {
    version: 1,
    width: 64,
    height: 64,
    artworkUrl,
    maskUrl,
    regions: [
        {
            key: 'sky',
            name: 'Sky',
            maskColor: '#010000',
            targetColor: '#3b82f6',
            required: true,
            requiredCoverage: 0.7,
            colorTolerance: 45,
            hint: 'Shade the top half blue.',
            points: 10,
            sortOrder: 0,
            pixelCount: 2048,
            bounds: { minX: 0, minY: 0, maxX: 63, maxY: 31 },
        },
        {
            key: 'grass',
            name: 'Grass',
            maskColor: '#000100',
            targetColor: '#22c55e',
            required: true,
            requiredCoverage: 0.7,
            colorTolerance: 45,
            hint: 'Shade the bottom half green.',
            points: 10,
            sortOrder: 1,
            pixelCount: 2048,
            bounds: { minX: 0, minY: 32, maxX: 63, maxY: 63 },
        },
    ],
    settings: {
        allowUndo: true,
        allowEraser: true,
        allowHints: true,
        palette: ['#3b82f6', '#22c55e', '#facc15', '#ef4444', '#111827'],
        brushSizes: [2, 4, 7, 10],
        defaultBrushSize: 4,
    },
    rewards: {
        starThresholds: [70, 85, 95],
    },
};
