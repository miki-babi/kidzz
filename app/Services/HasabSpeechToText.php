<?php

namespace App\Services;

use App\Contracts\SpeechToText;
use App\Exceptions\SpeechToTextFailedException;
use Axumoss\HasabAi\Endpoints\Transcription;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class HasabSpeechToText implements SpeechToText
{
    public function __construct(
        private Transcription $transcription,
    ) {}

    public function transcribe(string $path, string $language): string
    {
        try {
            $payload = $this->transcription->upload($path, $language, $language);
        } catch (Throwable $exception) {
            throw new SpeechToTextFailedException(
                $exception->getMessage(),
                previous: $exception,
            );
        }

        if (! is_array($payload)) {
            Log::error('voice.hasab invalid response', [
                'type' => get_debug_type($payload),
            ]);

            throw new SpeechToTextFailedException('Hasab transcription returned an invalid response.');
        }

        return $this->extractText($payload);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function extractText(array $payload): string
    {
        foreach (['text', 'transcription', 'transcript', 'result'] as $key) {
            $value = $payload[$key] ?? null;

            if (is_string($value) && trim($value) !== '') {
                return trim($value);
            }
        }

        foreach (['data.text', 'data.transcription', 'data.transcript', 'audio.transcription'] as $path) {
            $value = data_get($payload, $path);

            if (is_string($value) && trim($value) !== '') {
                return trim($value);
            }
        }

        $content = $payload['_content'] ?? null;

        if (is_string($content) && trim($content) !== '') {
            $decoded = json_decode($content, true);

            if (is_array($decoded)) {
                unset($decoded['_content']);

                return $this->extractText($decoded);
            }

            return trim($content);
        }

        Log::error('voice.hasab payload missing text', [
            'payload_keys' => array_keys($payload),
            'payload_snapshot' => $this->snapshot($payload),
        ]);

        throw new SpeechToTextFailedException('Hasab transcription did not include text.');
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function snapshot(array $payload): string
    {
        $encoded = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        if (! is_string($encoded)) {
            return '';
        }

        return Str::limit($encoded, 500);
    }
}
