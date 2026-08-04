import type { HexColor, Rgb } from '@/types/shading';

const MAX_RGB_DISTANCE = Math.sqrt(3 * 255 * 255);

export function clamp01(value: number): number {
    return Math.min(1, Math.max(0, value));
}

export function normalizeHex(color: string): HexColor {
    if (typeof color !== 'string' || color.length === 0) {
        throw new Error(`Invalid hex color: ${String(color)}`);
    }

    const trimmed = color.trim().toLowerCase();
    const short = /^#([0-9a-f]{3})$/i.exec(trimmed);

    if (short) {
        const [r, g, b] = short[1].split('');

        return `#${r}${r}${g}${g}${b}${b}`;
    }

    const full = /^#([0-9a-f]{6})$/i.exec(trimmed);

    if (!full) {
        throw new Error(`Invalid hex color: ${color}`);
    }

    return `#${full[1]}`;
}

export function hexToRgb(color: HexColor): Rgb {
    const hex = normalizeHex(color).slice(1);

    return {
        r: Number.parseInt(hex.slice(0, 2), 16),
        g: Number.parseInt(hex.slice(2, 4), 16),
        b: Number.parseInt(hex.slice(4, 6), 16),
    };
}

export function rgbToHex({ r, g, b }: Rgb): HexColor {
    const toByte = (value: number): string =>
        Math.round(Math.min(255, Math.max(0, value)))
            .toString(16)
            .padStart(2, '0');

    return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

export function rgbToPacked(rgb: Rgb): number {
    return (rgb.r << 16) | (rgb.g << 8) | rgb.b;
}

export function packedToRgb(packed: number): Rgb {
    return {
        r: (packed >> 16) & 0xff,
        g: (packed >> 8) & 0xff,
        b: packed & 0xff,
    };
}

export function euclideanRgbDistance(a: Rgb, b: Rgb): number {
    const dr = a.r - b.r;
    const dg = a.g - b.g;
    const db = a.b - b.b;

    return Math.sqrt(dr * dr + dg * dg + db * db);
}

export function colorQualityFromMeanDistance(meanDistance: number): number {
    return clamp01(1 - meanDistance / MAX_RGB_DISTANCE);
}

export function allocateMaskColors(count: number): HexColor[] {
    const colors: HexColor[] = [];
    let packed = 0x01_00_00;

    while (colors.length < count) {
        const rgb = packedToRgb(packed);

        if (!(rgb.r === 0 && rgb.g === 0 && rgb.b === 0)) {
            colors.push(rgbToHex(rgb));
        }

        packed += 0x2a_3b_11;

        if (packed > 0xff_ff_ff) {
            packed = (packed % 0xff_ff_ff) + 1;
        }
    }

    return colors;
}

export const MAX_EUCLIDEAN_RGB_DISTANCE = MAX_RGB_DISTANCE;
