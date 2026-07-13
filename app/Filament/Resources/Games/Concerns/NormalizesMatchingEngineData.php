<?php

namespace App\Filament\Resources\Games\Concerns;

use App\Enums\GameEngine;

trait NormalizesMatchingEngineData
{
    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function normalizeMatchingEngineData(array $data): array
    {
        $engine = $data['engine'] ?? GameEngine::React->value;

        if ($engine !== GameEngine::Matching->value) {
            $data['matching_config'] = null;

            return $data;
        }

        $config = is_array($data['matching_config'] ?? null)
            ? $data['matching_config']
            : [];

        $rounds = [];

        foreach ($config['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $center = is_array($round['center'] ?? null) ? $round['center'] : [];
            $choices = [];

            foreach ($round['choices'] ?? [] as $choice) {
                if (! is_array($choice)) {
                    continue;
                }

                $choices[] = $this->normalizeMatchingFace($choice);
            }

            $rounds[] = [
                ...$round,
                'center' => $this->normalizeMatchingFace($center),
                'choices' => $choices,
                'correct_key' => isset($round['correct_key'])
                    ? (string) $round['correct_key']
                    : null,
            ];
        }

        unset($config['items'], $config['total_rounds'], $config['choices_per_round']);

        $data['matching_config'] = [
            ...$config,
            'rounds' => $rounds,
        ];

        return $data;
    }

    /**
     * @param  array<string, mixed>  $face
     * @return array<string, mixed>
     */
    private function normalizeMatchingFace(array $face): array
    {
        $asset = $face['asset'] ?? null;

        if (is_array($asset)) {
            $asset = $asset[0] ?? null;
        }

        return [
            ...$face,
            'asset' => is_string($asset) ? $asset : null,
        ];
    }
}
