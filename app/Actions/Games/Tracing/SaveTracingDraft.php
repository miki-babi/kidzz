<?php

namespace App\Actions\Games\Tracing;

use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class SaveTracingDraft
{
    /**
     * @param  array{
     *     revision: int,
     *     settings: array<string, mixed>,
     *     rounds: list<array<string, mixed>>
     * }  $payload
     */
    public function handle(Game $game, User $user, array $payload): GameVersion
    {
        if ($game->engine !== GameEngine::Tracing) {
            throw ValidationException::withMessages([
                'game' => 'Drafts can only be saved for a tracing game.',
            ]);
        }

        return DB::transaction(function () use ($game, $payload): GameVersion {
            $draft = GameVersion::query()
                ->where('game_id', $game->id)
                ->draft()
                ->orderByDesc('version')
                ->lockForUpdate()
                ->first();

            if ($draft === null) {
                throw ValidationException::withMessages([
                    'draft' => 'No draft version exists for this game.',
                ]);
            }

            if ((int) $payload['revision'] !== $draft->revision) {
                throw new ConflictHttpException('Draft revision conflict. Reload and try again.');
            }

            $existingRounds = is_array($draft->editor_state['rounds'] ?? null)
                ? $draft->editor_state['rounds']
                : [];
            /** @var array<string, array<string, mixed>> $existingById */
            $existingById = [];

            foreach ($existingRounds as $existing) {
                if (is_array($existing) && is_string($existing['id'] ?? null)) {
                    $existingById[$existing['id']] = $existing;
                }
            }

            $normalizedRounds = [];

            foreach ($payload['rounds'] as $index => $round) {
                $id = (string) $round['id'];
                $previous = $existingById[$id] ?? [];

                $normalizedRounds[] = [
                    'id' => $id,
                    'label' => (string) $round['label'],
                    'sortOrder' => (int) ($round['sortOrder'] ?? $index),
                    'voice' => $this->normalizeVoice($previous['voice'] ?? null),
                    'originalArtworkPath' => $previous['originalArtworkPath'] ?? null,
                    'previewArtworkPath' => $previous['previewArtworkPath'] ?? null,
                    'thumbnailPath' => $previous['thumbnailPath'] ?? null,
                    'width' => $previous['width'] ?? null,
                    'height' => $previous['height'] ?? null,
                    'strokes' => array_values(array_map(
                        fn (array $stroke): array => [
                            'id' => (string) $stroke['id'],
                            'width' => (float) ($stroke['width'] ?? 14),
                            'waypoints' => array_values(array_map(
                                fn (array $point): array => [
                                    'x' => (float) $point['x'],
                                    'y' => (float) $point['y'],
                                ],
                                $stroke['waypoints'] ?? [],
                            )),
                        ],
                        $round['strokes'] ?? [],
                    )),
                ];
            }

            $draft->fill([
                'editor_state' => [
                    'rounds' => $normalizedRounds,
                    'settings' => $payload['settings'],
                ],
                'settings' => $payload['settings'],
                'revision' => $draft->revision + 1,
            ])->save();

            return $draft->fresh();
        });
    }

    /**
     * @return array{en: string|null, am: string|null}|null
     */
    private function normalizeVoice(mixed $voice): ?array
    {
        if (! is_array($voice)) {
            return null;
        }

        $en = $voice['en'] ?? null;
        $am = $voice['am'] ?? null;

        if (! is_string($en) && ! is_string($am)) {
            return null;
        }

        return [
            'en' => is_string($en) && $en !== '' ? $en : null,
            'am' => is_string($am) && $am !== '' ? $am : null,
        ];
    }
}
