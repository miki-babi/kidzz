<?php

namespace App\Actions\Admin;

use App\Enums\GameEngine;
use App\Support\VoiceLanguage;

/**
 * Ported from the Filament NormalizesMatchingEngineData trait — same
 * normalization rules as a plain invokable action so controllers and
 * tests can use it without Livewire.
 */
class NormalizeGamePayload
{
    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public function handle(array $data): array
    {
        $engine = $data['engine'] ?? GameEngine::Matching->value;

        if ($engine !== GameEngine::Matching->value) {
            $data['matching_config'] = null;
        } else {
            $data = $this->normalizeMatchingConfig($data);
        }

        if ($engine !== GameEngine::Emotions->value) {
            $data['emotions_config'] = null;
        } else {
            $data = $this->normalizeEmotionsConfig($data);
        }

        if ($engine !== GameEngine::Story->value) {
            $data['story_config'] = null;
        } else {
            $data = $this->normalizeStoryConfig($data);
        }

        if ($engine !== GameEngine::Speech->value) {
            $data['speech_config'] = null;
        } else {
            $data = $this->normalizeSpeechConfig($data);
        }

        $data['available_on_web'] = (bool) ($data['available_on_web'] ?? true);
        $data['available_on_mobile'] = (bool) ($data['available_on_mobile'] ?? true);

        if ($engine === GameEngine::Speech->value) {
            $data['available_on_web'] = false;
        }

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeMatchingConfig(array $data): array
    {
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
                'voice' => $this->normalizeRoundVoice($round['voice'] ?? null),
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
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeEmotionsConfig(array $data): array
    {
        $config = is_array($data['emotions_config'] ?? null)
            ? $data['emotions_config']
            : [];

        $rounds = [];

        foreach ($config['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $choices = [];

            foreach ($round['choices'] ?? [] as $choice) {
                if (! is_array($choice)) {
                    continue;
                }

                $choices[] = $this->normalizeEmotionChoice($choice);
            }

            $rounds[] = [
                ...$round,
                'instruction' => isset($round['instruction'])
                    ? trim((string) $round['instruction'])
                    : '',
                'choices' => $choices,
                'correct_key' => isset($round['correct_key'])
                    ? (string) $round['correct_key']
                    : null,
                'voice' => $this->normalizeRoundVoice($round['voice'] ?? null),
            ];
        }

        $data['emotions_config'] = [
            ...$config,
            'rounds' => $rounds,
        ];

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeStoryConfig(array $data): array
    {
        $config = is_array($data['story_config'] ?? null)
            ? $data['story_config']
            : [];

        $pages = [];

        foreach ($config['pages'] ?? [] as $page) {
            if (! is_array($page)) {
                continue;
            }

            $text = is_array($page['text'] ?? null) ? $page['text'] : [];

            $pages[] = [
                ...$page,
                'illustration' => $this->normalizeUploadPath($page['illustration'] ?? null),
                'text' => [
                    'en' => trim((string) ($text['en'] ?? '')),
                    'am' => trim((string) ($text['am'] ?? '')),
                ],
                'voice' => $this->normalizeRoundVoice($page['voice'] ?? null),
            ];
        }

        $data['story_config'] = [
            ...$config,
            'pages' => $pages,
        ];

        return $data;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeSpeechConfig(array $data): array
    {
        $config = is_array($data['speech_config'] ?? null)
            ? $data['speech_config']
            : [];

        $rounds = [];

        foreach ($config['rounds'] ?? [] as $round) {
            if (! is_array($round)) {
                continue;
            }

            $rounds[] = [
                ...$round,
                'label' => isset($round['label'])
                    ? trim((string) $round['label'])
                    : '',
                'intended_text' => isset($round['intended_text'])
                    ? trim((string) $round['intended_text'])
                    : '',
                'language' => VoiceLanguage::normalize(
                    isset($round['language']) ? (string) $round['language'] : null,
                ),
                'image' => $this->normalizeUploadPath($round['image'] ?? null),
                'voice' => $this->normalizeRoundVoice($round['voice'] ?? null),
            ];
        }

        $data['speech_config'] = [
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

    /**
     * @param  array<string, mixed>  $choice
     * @return array<string, mixed>
     */
    private function normalizeEmotionChoice(array $choice): array
    {
        $asset = $choice['asset'] ?? null;

        if (is_array($asset)) {
            $asset = $asset[0] ?? null;
        }

        $mediaType = (string) ($choice['media_type'] ?? 'image');

        if (! in_array($mediaType, ['image', 'video'], true)) {
            $mediaType = 'image';
        }

        return [
            ...$choice,
            'asset' => is_string($asset) ? $asset : null,
            'media_type' => $mediaType,
        ];
    }

    /**
     * @return array{en: string|null, am: string|null}|null
     */
    private function normalizeRoundVoice(mixed $voice): ?array
    {
        if (! is_array($voice)) {
            return null;
        }

        return [
            'en' => $this->normalizeUploadPath($voice['en'] ?? null),
            'am' => $this->normalizeUploadPath($voice['am'] ?? null),
        ];
    }

    private function normalizeUploadPath(mixed $path): ?string
    {
        if (is_array($path)) {
            $path = $path[0] ?? null;
        }

        return is_string($path) && $path !== '' ? $path : null;
    }
}
