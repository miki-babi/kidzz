<?php

namespace App\Support;

use Normalizer;

class SpokenPhraseMatcher
{
    public function matches(string $heard, string $intended, int $threshold = 80): bool
    {
        $heardNormalized = $this->normalize($heard);
        $intendedNormalized = $this->normalize($intended);

        if ($heardNormalized === '' || $intendedNormalized === '') {
            return false;
        }

        if ($heardNormalized === $intendedNormalized) {
            return true;
        }

        if ($this->containsSimilarWindow($heardNormalized, $intendedNormalized, $threshold)) {
            return true;
        }

        return $this->similarEnough($heardNormalized, $intendedNormalized, $threshold);
    }

    public function normalize(string $value): string
    {
        $normalized = class_exists(Normalizer::class)
            ? (Normalizer::normalize($value, Normalizer::FORM_C) ?: $value)
            : $value;

        $normalized = mb_strtolower($normalized);
        $normalized = preg_replace('/[\p{P}\p{S}]+/u', '', $normalized) ?? $normalized;
        $normalized = preg_replace('/\s+/u', ' ', $normalized) ?? $normalized;

        return trim($normalized);
    }

    private function containsSimilarWindow(string $heard, string $intended, int $threshold): bool
    {
        $heardTokens = explode(' ', $heard);
        $intendedTokens = explode(' ', $intended);
        $windowSize = count($intendedTokens);

        if ($windowSize < 1 || count($heardTokens) < $windowSize) {
            return false;
        }

        $lastOffset = count($heardTokens) - $windowSize;

        for ($offset = 0; $offset <= $lastOffset; $offset++) {
            $window = implode(' ', array_slice($heardTokens, $offset, $windowSize));

            if ($window === $intended || $this->similarEnough($window, $intended, $threshold)) {
                return true;
            }
        }

        return false;
    }

    private function similarEnough(string $heard, string $intended, int $threshold): bool
    {
        similar_text($heard, $intended, $percent);

        return $percent >= $threshold;
    }
}
