<?php

namespace App\Services;

use GdImage;
use InvalidArgumentException;

class ShadingMaskInspector
{
    /**
     * @param  list<array{key: string, mask_color: string}>  $regions
     * @return array{
     *     regions: array<string, array{pixel_count: int, bounds: array{minX: int, minY: int, maxX: int, maxY: int}}>,
     *     edge_complexity: float,
     *     boundary_pixel_count: int,
     *     width: int,
     *     height: int
     * }
     */
    public function inspect(
        string $absoluteMaskPath,
        int $expectedWidth,
        int $expectedHeight,
        array $regions,
    ): array {
        if (! is_file($absoluteMaskPath)) {
            throw new InvalidArgumentException('Mask file was not found.');
        }

        $contents = file_get_contents($absoluteMaskPath);

        if ($contents === false) {
            throw new InvalidArgumentException('Mask file could not be read.');
        }

        return $this->inspectContents($contents, $expectedWidth, $expectedHeight, $regions);
    }

    /**
     * @param  list<array{key: string, mask_color: string}>  $regions
     * @return array{
     *     regions: array<string, array{pixel_count: int, bounds: array{minX: int, minY: int, maxX: int, maxY: int}}>,
     *     edge_complexity: float,
     *     boundary_pixel_count: int,
     *     width: int,
     *     height: int
     * }
     */
    public function inspectContents(
        string $contents,
        int $expectedWidth,
        int $expectedHeight,
        array $regions,
    ): array {
        if ($expectedWidth < 1 || $expectedHeight < 1) {
            throw new InvalidArgumentException('Expected mask dimensions must be positive.');
        }

        if ($regions === []) {
            throw new InvalidArgumentException('At least one configured region is required.');
        }

        $imageInfo = @getimagesizefromstring($contents);

        if ($imageInfo === false || ($imageInfo[2] ?? null) !== IMAGETYPE_PNG) {
            throw new InvalidArgumentException('Mask must be a valid PNG.');
        }

        $image = @imagecreatefromstring($contents);

        if (! $image instanceof GdImage) {
            throw new InvalidArgumentException('Mask PNG could not be decoded.');
        }

        try {
            $width = imagesx($image);
            $height = imagesy($image);

            if ($width !== $expectedWidth || $height !== $expectedHeight) {
                throw new InvalidArgumentException(
                    'Mask dimensions must match gameplay artwork dimensions.',
                );
            }

            $expectedColors = [];
            $stats = [];

            foreach ($regions as $region) {
                $key = trim($region['key']);
                $color = strtolower(trim($region['mask_color']));

                if ($key === '' || ! preg_match('/^#[0-9a-f]{6}$/', $color)) {
                    throw new InvalidArgumentException('Every region must have a valid key and mask color.');
                }

                if (isset($stats[$key])) {
                    throw new InvalidArgumentException("Duplicate region key {$key}.");
                }

                if (isset($expectedColors[$color])) {
                    throw new InvalidArgumentException("Duplicate mask color {$color}.");
                }

                $expectedColors[$color] = $key;
                $stats[$key] = [
                    'pixel_count' => 0,
                    'bounds' => [
                        'minX' => $width,
                        'minY' => $height,
                        'maxX' => -1,
                        'maxY' => -1,
                    ],
                ];
            }

            $boundaryPixelCount = 0;
            $filledPixelCount = 0;

            for ($y = 0; $y < $height; $y++) {
                for ($x = 0; $x < $width; $x++) {
                    $pixel = $this->pixelAt($image, $x, $y);

                    if ($pixel['alpha'] === 127) {
                        continue;
                    }

                    if ($pixel['alpha'] !== 0) {
                        throw new InvalidArgumentException(
                            'Mask contains partially transparent pixels. Use only fully opaque or fully transparent pixels.',
                        );
                    }

                    $hex = sprintf('#%02x%02x%02x', $pixel['red'], $pixel['green'], $pixel['blue']);
                    $key = $expectedColors[$hex] ?? null;

                    if ($key === null) {
                        throw new InvalidArgumentException("Mask contains unknown color {$hex}.");
                    }

                    $stats[$key]['pixel_count']++;
                    $stats[$key]['bounds']['minX'] = min($stats[$key]['bounds']['minX'], $x);
                    $stats[$key]['bounds']['minY'] = min($stats[$key]['bounds']['minY'], $y);
                    $stats[$key]['bounds']['maxX'] = max($stats[$key]['bounds']['maxX'], $x);
                    $stats[$key]['bounds']['maxY'] = max($stats[$key]['bounds']['maxY'], $y);
                    $filledPixelCount++;

                    if ($this->isBoundaryPixel($image, $x, $y, $width, $height, $pixel)) {
                        $boundaryPixelCount++;
                    }
                }
            }

            foreach ($stats as $key => $stat) {
                if ($stat['pixel_count'] === 0) {
                    throw new InvalidArgumentException(
                        "Region {$key} has no opaque pixels in the mask.",
                    );
                }
            }

            return [
                'regions' => $stats,
                'edge_complexity' => $filledPixelCount > 0
                    ? $boundaryPixelCount / $filledPixelCount
                    : 0.0,
                'boundary_pixel_count' => $boundaryPixelCount,
                'width' => $width,
                'height' => $height,
            ];
        } finally {
            imagedestroy($image);
        }
    }

    /**
     * @param  array{red: int, green: int, blue: int, alpha: int}  $pixel
     */
    private function isBoundaryPixel(
        GdImage $image,
        int $x,
        int $y,
        int $width,
        int $height,
        array $pixel,
    ): bool {
        foreach ([[-1, 0], [1, 0], [0, -1], [0, 1]] as [$deltaX, $deltaY]) {
            $neighborX = $x + $deltaX;
            $neighborY = $y + $deltaY;

            if ($neighborX < 0 || $neighborY < 0 || $neighborX >= $width || $neighborY >= $height) {
                return true;
            }

            $neighbor = $this->pixelAt($image, $neighborX, $neighborY);

            if (
                $neighbor['alpha'] !== 0
                || $neighbor['red'] !== $pixel['red']
                || $neighbor['green'] !== $pixel['green']
                || $neighbor['blue'] !== $pixel['blue']
            ) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array{red: int, green: int, blue: int, alpha: int}
     */
    private function pixelAt(GdImage $image, int $x, int $y): array
    {
        $color = imagecolorsforindex($image, imagecolorat($image, $x, $y));

        return [
            'red' => (int) $color['red'],
            'green' => (int) $color['green'],
            'blue' => (int) $color['blue'],
            'alpha' => (int) $color['alpha'],
        ];
    }
}
