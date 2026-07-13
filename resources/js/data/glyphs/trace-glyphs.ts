export type Point = { x: number; y: number };

export type Stroke = {
    id: string;
    path: string;
    waypoints: Point[];
    width: number;
};

export type Glyph = {
    id: string;
    label: string;
    script: 'latin' | 'amharic';
    viewBox: [number, number, number, number];
    outlinePath: string;
    strokes: Stroke[];
};

export const LATIN_TRACE_GLYPHS: Glyph[] = [
    {
        id: 'A',
        label: 'A',
        script: 'latin',
        viewBox: [0, 0, 100, 100],
        outlinePath:
            'M50 12 L18 88 H32 L38 72 H62 L68 88 H82 L50 12 Z M42 58 L50 36 L58 58 Z',
        strokes: [
            {
                id: 'a1',
                path: 'M50 18 L22 82',
                width: 14,
                waypoints: [
                    { x: 50, y: 18 },
                    { x: 43, y: 34 },
                    { x: 36, y: 50 },
                    { x: 29, y: 66 },
                    { x: 22, y: 82 },
                ],
            },
            {
                id: 'a2',
                path: 'M50 18 L78 82',
                width: 14,
                waypoints: [
                    { x: 50, y: 18 },
                    { x: 57, y: 34 },
                    { x: 64, y: 50 },
                    { x: 71, y: 66 },
                    { x: 78, y: 82 },
                ],
            },
            {
                id: 'a3',
                path: 'M34 58 H66',
                width: 14,
                waypoints: [
                    { x: 34, y: 58 },
                    { x: 42, y: 58 },
                    { x: 50, y: 58 },
                    { x: 58, y: 58 },
                    { x: 66, y: 58 },
                ],
            },
        ],
    },
    {
        id: 'B',
        label: 'B',
        script: 'latin',
        viewBox: [0, 0, 100, 100],
        outlinePath:
            'M22 14 H52 C70 14 78 24 78 34 C78 42 72 48 62 50 C74 52 82 60 82 70 C82 82 72 88 52 88 H22 Z M36 28 V44 H50 C58 44 64 40 64 34 C64 28 58 28 50 28 Z M36 56 V74 H54 C64 74 68 68 68 64 C68 58 62 56 54 56 Z',
        strokes: [
            {
                id: 'b1',
                path: 'M28 18 V82',
                width: 14,
                waypoints: [
                    { x: 28, y: 18 },
                    { x: 28, y: 34 },
                    { x: 28, y: 50 },
                    { x: 28, y: 66 },
                    { x: 28, y: 82 },
                ],
            },
            {
                id: 'b2',
                path: 'M28 18 H52 C68 18 74 28 74 36 C74 44 68 50 52 50 H28',
                width: 14,
                waypoints: [
                    { x: 28, y: 18 },
                    { x: 44, y: 18 },
                    { x: 60, y: 22 },
                    { x: 70, y: 36 },
                    { x: 56, y: 48 },
                    { x: 28, y: 50 },
                ],
            },
            {
                id: 'b3',
                path: 'M28 50 H54 C70 50 78 60 78 68 C78 78 68 84 54 84 H28',
                width: 14,
                waypoints: [
                    { x: 28, y: 50 },
                    { x: 46, y: 50 },
                    { x: 64, y: 56 },
                    { x: 74, y: 68 },
                    { x: 58, y: 82 },
                    { x: 28, y: 84 },
                ],
            },
        ],
    },
    {
        id: 'C',
        label: 'C',
        script: 'latin',
        viewBox: [0, 0, 100, 100],
        outlinePath:
            'M78 28 C70 16 58 12 48 12 C28 12 16 28 16 50 C16 72 28 88 48 88 C58 88 70 84 78 72',
        strokes: [
            {
                id: 'c1',
                path: 'M74 28 C66 16 56 14 48 14 C30 14 20 30 20 50 C20 70 30 86 48 86 C56 86 66 84 74 72',
                width: 14,
                waypoints: [
                    { x: 74, y: 28 },
                    { x: 60, y: 16 },
                    { x: 40, y: 18 },
                    { x: 24, y: 36 },
                    { x: 20, y: 50 },
                    { x: 24, y: 64 },
                    { x: 40, y: 82 },
                    { x: 60, y: 84 },
                    { x: 74, y: 72 },
                ],
            },
        ],
    },
    {
        id: 'D',
        label: 'D',
        script: 'latin',
        viewBox: [0, 0, 100, 100],
        outlinePath:
            'M22 14 H48 C72 14 84 30 84 50 C84 70 72 86 48 86 H22 Z M36 28 V72 H48 C62 72 70 62 70 50 C70 38 62 28 48 28 Z',
        strokes: [
            {
                id: 'd1',
                path: 'M28 18 V82',
                width: 14,
                waypoints: [
                    { x: 28, y: 18 },
                    { x: 28, y: 34 },
                    { x: 28, y: 50 },
                    { x: 28, y: 66 },
                    { x: 28, y: 82 },
                ],
            },
            {
                id: 'd2',
                path: 'M28 18 H48 C70 18 80 32 80 50 C80 68 70 82 48 82 H28',
                width: 14,
                waypoints: [
                    { x: 28, y: 18 },
                    { x: 48, y: 18 },
                    { x: 68, y: 28 },
                    { x: 78, y: 50 },
                    { x: 68, y: 72 },
                    { x: 48, y: 82 },
                    { x: 28, y: 82 },
                ],
            },
        ],
    },
];

export const AMHARIC_TRACE_GLYPHS: Glyph[] = [
    // ሀ — U shape (open at top, curve at bottom), matching print reference.
    {
        id: 'ha',
        label: 'ሀ',
        script: 'amharic',
        viewBox: [0, 0, 100, 100],
        outlinePath: 'M28 12 V58 C28 86 72 86 72 58 V12',
        strokes: [
            {
                id: 'ha1',
                path: 'M28 12 V58 C28 86 72 86 72 58 V12',
                width: 14,
                waypoints: [
                    { x: 28, y: 12 },
                    { x: 28, y: 28 },
                    { x: 28, y: 44 },
                    { x: 28, y: 58 },
                    { x: 36, y: 74 },
                    { x: 50, y: 82 },
                    { x: 64, y: 74 },
                    { x: 72, y: 58 },
                    { x: 72, y: 44 },
                    { x: 72, y: 28 },
                    { x: 72, y: 12 },
                ],
            },
        ],
    },
    // ለ — inverted V / wishbone with short top nub (print reference).
    {
        id: 'la',
        label: 'ለ',
        script: 'amharic',
        viewBox: [0, 0, 100, 100],
        outlinePath: 'M50 8 V24 C40 42 28 62 22 86 M50 24 C60 42 72 62 78 86',
        strokes: [
            {
                id: 'la1',
                path: 'M50 8 V24 C40 42 28 62 22 86',
                width: 14,
                waypoints: [
                    { x: 50, y: 8 },
                    { x: 50, y: 18 },
                    { x: 50, y: 24 },
                    { x: 42, y: 40 },
                    { x: 32, y: 58 },
                    { x: 26, y: 72 },
                    { x: 22, y: 86 },
                ],
            },
            {
                id: 'la2',
                path: 'M50 24 C60 42 72 62 78 86',
                width: 14,
                waypoints: [
                    { x: 50, y: 24 },
                    { x: 58, y: 40 },
                    { x: 66, y: 54 },
                    { x: 72, y: 70 },
                    { x: 78, y: 86 },
                ],
            },
        ],
    },
    // ጠ — lowercase "m" shape (three legs, two top arches).
    {
        id: 'ta',
        label: 'ጠ',
        script: 'amharic',
        viewBox: [0, 0, 100, 100],
        outlinePath:
            'M20 82 V28 C20 16 30 12 38 18 C44 12 50 12 56 18 C64 12 74 16 74 28 V82',
        strokes: [
            {
                id: 'ta1',
                path: 'M22 18 V82',
                width: 14,
                waypoints: [
                    { x: 22, y: 18 },
                    { x: 22, y: 34 },
                    { x: 22, y: 50 },
                    { x: 22, y: 66 },
                    { x: 22, y: 82 },
                ],
            },
            {
                id: 'ta2',
                path: 'M22 18 C32 10 42 10 50 18 V82',
                width: 14,
                waypoints: [
                    { x: 22, y: 18 },
                    { x: 32, y: 12 },
                    { x: 40, y: 12 },
                    { x: 50, y: 18 },
                    { x: 50, y: 40 },
                    { x: 50, y: 60 },
                    { x: 50, y: 82 },
                ],
            },
            {
                id: 'ta3',
                path: 'M50 18 C60 10 70 10 78 18 V82',
                width: 14,
                waypoints: [
                    { x: 50, y: 18 },
                    { x: 60, y: 12 },
                    { x: 68, y: 12 },
                    { x: 78, y: 18 },
                    { x: 78, y: 40 },
                    { x: 78, y: 60 },
                    { x: 78, y: 82 },
                ],
            },
        ],
    },
    // በ — inverted ሀ (∩ arch, open at bottom).
    {
        id: 'ba',
        label: 'በ',
        script: 'amharic',
        viewBox: [0, 0, 100, 100],
        outlinePath: 'M28 88 V42 C28 14 72 14 72 42 V88',
        strokes: [
            {
                id: 'ba1',
                path: 'M28 88 V42 C28 14 72 14 72 42 V88',
                width: 14,
                waypoints: [
                    { x: 28, y: 88 },
                    { x: 28, y: 72 },
                    { x: 28, y: 56 },
                    { x: 28, y: 42 },
                    { x: 36, y: 26 },
                    { x: 50, y: 18 },
                    { x: 64, y: 26 },
                    { x: 72, y: 42 },
                    { x: 72, y: 56 },
                    { x: 72, y: 72 },
                    { x: 72, y: 88 },
                ],
            },
        ],
    },
];
