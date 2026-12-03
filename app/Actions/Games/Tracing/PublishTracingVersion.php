<?php

namespace App\Actions\Games\Tracing;

use App\Enums\GameEngine;
use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class PublishTracingVersion
{
    public function __construct(
        private CreateOrCloneDraftVersion $createOrCloneDraftVersion,
    ) {}

    public function handle(Game $game, User $user): GameVersion
    {
        if ($game->engine !== GameEngine::Tracing) {
            throw ValidationException::withMessages([
                'game' => 'Only tracing games can be published through this action.',
            ]);
        }

        $prepared = DB::transaction(function () use ($game): array {
            Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();

            $draft = GameVersion::query()
                ->where('game_id', $game->id)
                ->draft()
                ->orderByDesc('version')
                ->lockForUpdate()
                ->first();

            if ($draft === null) {
                throw ValidationException::withMessages([
                    'draft' => 'Nothing to publish.',
                ]);
            }

            $this->assertCompleteDraft($draft);

            return [
                'id' => $draft->id,
                'revision' => $draft->revision,
                'editor_state' => $draft->editor_state,
                'settings' => $draft->settings,
                'version' => $draft->version,
            ];
        });

        $disk = Storage::disk((string) config('tracing.disk', 'public'));
        $rounds = is_array($prepared['editor_state']['rounds'] ?? null)
            ? $prepared['editor_state']['rounds']
            : [];

        foreach ($rounds as $index => $round) {
            $path = is_array($round) ? ($round['previewArtworkPath'] ?? null) : null;

            if (! is_string($path) || $path === '' || ! $disk->exists($path)) {
                throw ValidationException::withMessages([
                    "rounds.{$index}.artwork" => 'Each round needs artwork on disk before publishing.',
                ]);
            }
        }

        return DB::transaction(function () use ($game, $user, $prepared, $rounds): GameVersion {
            $lockedGame = Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();
            $draft = GameVersion::query()
                ->whereKey($prepared['id'])
                ->lockForUpdate()
                ->firstOrFail();

            if (! $draft->isDraft() || $draft->revision !== $prepared['revision']) {
                throw new ConflictHttpException(
                    'The draft changed while publishing. Try publishing again.',
                );
            }

            usort(
                $rounds,
                fn (array $a, array $b): int => ((int) ($a['sortOrder'] ?? 0)) <=> ((int) ($b['sortOrder'] ?? 0)),
            );

            $definitionRounds = [];

            foreach ($rounds as $round) {
                $definitionRounds[] = [
                    'id' => (string) $round['id'],
                    'label' => (string) $round['label'],
                    'voice' => is_array($round['voice'] ?? null)
                        ? [
                            'en' => is_string($round['voice']['en'] ?? null) ? $round['voice']['en'] : null,
                            'am' => is_string($round['voice']['am'] ?? null) ? $round['voice']['am'] : null,
                        ]
                        : null,
                    'artworkPath' => (string) $round['previewArtworkPath'],
                    'width' => (int) $round['width'],
                    'height' => (int) $round['height'],
                    'viewBox' => [0, 0, 100, 100],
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
                        is_array($round['strokes'] ?? null) ? $round['strokes'] : [],
                    )),
                ];
            }

            $firstThumb = $rounds[0]['thumbnailPath'] ?? null;

            $definition = [
                'version' => $draft->version,
                'settings' => $prepared['settings'] ?? ['hitRadius' => 12],
                'rounds' => $definitionRounds,
            ];

            $draft->update([
                'state' => GameVersionState::Published,
                'published_at' => now(),
                'definition_json' => $definition,
                'editor_state' => [
                    'rounds' => $rounds,
                    'settings' => $prepared['settings'] ?? ['hitRadius' => 12],
                ],
                'thumbnail_path' => is_string($firstThumb) ? $firstThumb : $draft->thumbnail_path,
            ]);

            if (
                is_string($firstThumb)
                && (
                    $lockedGame->imagePath === null
                    || str_starts_with((string) $lockedGame->imagePath, "tracing/{$lockedGame->id}/")
                )
            ) {
                $lockedGame->update(['imagePath' => $firstThumb]);
            }

            $this->createOrCloneDraftVersion->handle($lockedGame->fresh(), $user);

            return $draft->fresh();
        });
    }

    private function assertCompleteDraft(GameVersion $draft): void
    {
        $rounds = is_array($draft->editor_state['rounds'] ?? null)
            ? $draft->editor_state['rounds']
            : [];

        if ($rounds === []) {
            throw ValidationException::withMessages([
                'rounds' => 'Add at least one round before publishing.',
            ]);
        }

        foreach ($rounds as $index => $round) {
            if (! is_array($round)) {
                throw ValidationException::withMessages([
                    "rounds.{$index}" => 'Round data is invalid.',
                ]);
            }

            if (
                ! is_string($round['previewArtworkPath'] ?? null)
                || $round['previewArtworkPath'] === ''
                || ! isset($round['width'], $round['height'])
            ) {
                throw ValidationException::withMessages([
                    "rounds.{$index}.artwork" => 'Each round needs artwork before publishing.',
                ]);
            }

            $strokes = is_array($round['strokes'] ?? null) ? $round['strokes'] : [];

            if ($strokes === []) {
                throw ValidationException::withMessages([
                    "rounds.{$index}.strokes" => 'Each round needs at least one stroke.',
                ]);
            }

            foreach ($strokes as $strokeIndex => $stroke) {
                $waypoints = is_array($stroke['waypoints'] ?? null) ? $stroke['waypoints'] : [];

                if (count($waypoints) < 2) {
                    throw ValidationException::withMessages([
                        "rounds.{$index}.strokes.{$strokeIndex}.waypoints" => 'Each stroke needs at least two waypoints.',
                    ]);
                }
            }
        }

        if (! is_array($draft->settings)) {
            throw ValidationException::withMessages([
                'settings' => 'Tracing settings must be configured before publishing.',
            ]);
        }
    }
}
