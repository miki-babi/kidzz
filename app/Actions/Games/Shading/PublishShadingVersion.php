<?php

namespace App\Actions\Games\Shading;

use App\Enums\GameVersionState;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use App\Services\ShadingDifficultyCalculator;
use App\Services\ShadingMaskInspector;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class PublishShadingVersion
{
    public function __construct(
        private ShadingMaskInspector $maskInspector,
        private ShadingDifficultyCalculator $difficultyCalculator,
        private CreateOrCloneDraftVersion $createOrCloneDraftVersion,
    ) {}

    public function handle(Game $game, User $user): GameVersion
    {
        $prepared = DB::transaction(function () use ($game): array {
            Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();

            $draft = GameVersion::query()
                ->where('game_id', $game->id)
                ->draft()
                ->with('regions')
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
                'width' => $draft->width,
                'height' => $draft->height,
                'preview_artwork_path' => $draft->preview_artwork_path,
                'mask_path' => $draft->mask_path,
                'regions' => $draft->regions->map(fn ($region): array => [
                    'key' => $region->key,
                    'mask_color' => strtolower($region->mask_color),
                    'required' => $region->required,
                    'required_coverage' => $region->required_coverage,
                    'color_tolerance' => $region->color_tolerance,
                    'points' => $region->points,
                ])->values()->all(),
            ];
        });

        $disk = Storage::disk((string) config('shading.disk', 'public'));

        if (
            ! $disk->exists($prepared['preview_artwork_path'])
            || ! $disk->exists($prepared['mask_path'])
        ) {
            throw ValidationException::withMessages([
                'artwork' => 'Artwork and mask files must exist before publishing.',
            ]);
        }

        try {
            $inspection = $this->maskInspector->inspectContents(
                $disk->get($prepared['mask_path']),
                $prepared['width'],
                $prepared['height'],
                $prepared['regions'],
            );
        } catch (InvalidArgumentException $exception) {
            throw ValidationException::withMessages([
                'mask' => $exception->getMessage(),
            ]);
        }

        return DB::transaction(function () use (
            $game,
            $user,
            $prepared,
            $inspection,
        ): GameVersion {
            $lockedGame = Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();
            $draft = GameVersion::query()
                ->whereKey($prepared['id'])
                ->with('regions')
                ->lockForUpdate()
                ->firstOrFail();

            if (
                ! $draft->isDraft()
                || $draft->revision !== $prepared['revision']
                || $draft->mask_path !== $prepared['mask_path']
            ) {
                throw new ConflictHttpException(
                    'The draft changed while its mask was being inspected. Try publishing again.',
                );
            }

            foreach ($draft->regions as $region) {
                $stats = $inspection['regions'][$region->key] ?? null;

                if ($stats === null) {
                    throw ValidationException::withMessages([
                        'mask' => "Mask statistics are missing for region {$region->key}.",
                    ]);
                }

                $region->update([
                    'pixel_count' => $stats['pixel_count'],
                    'bounds_json' => $stats['bounds'],
                ]);
            }

            $draft->refresh()->load('regions');
            $difficulty = $this->difficultyCalculator->calculate(
                $draft->regions,
                $inspection['edge_complexity'],
            );

            $definition = [
                'version' => $draft->version,
                'width' => $draft->width,
                'height' => $draft->height,
                'artworkPath' => $draft->preview_artwork_path,
                'maskPath' => $draft->mask_path,
                'referencePath' => $draft->reference_image_path,
                'regions' => $draft->regions->map(fn ($region): array => [
                    'key' => $region->key,
                    'name' => $region->name,
                    'maskColor' => $region->mask_color,
                    'targetColor' => $region->target_color,
                    'required' => $region->required,
                    'requiredCoverage' => $region->required_coverage,
                    'colorTolerance' => $region->color_tolerance,
                    'hint' => $region->hint,
                    'points' => $region->points,
                    'sortOrder' => $region->sort_order,
                    'pixelCount' => $region->pixel_count,
                    'bounds' => $region->bounds_json,
                ])->values()->all(),
                'settings' => $draft->settings,
                'rewards' => $draft->rewards,
                'difficultyScore' => $difficulty['score'],
                'difficultyLevel' => $difficulty['level'],
                'edgeComplexity' => $inspection['edge_complexity'],
                'boundaryPixelCount' => $inspection['boundary_pixel_count'],
            ];

            $draft->update([
                'state' => GameVersionState::Published,
                'published_at' => now(),
                'definition_json' => $definition,
                'difficulty_score' => $difficulty['score'],
                'difficulty_level' => $difficulty['level'],
            ]);

            if (
                $draft->thumbnail_path !== null
                && (
                    $lockedGame->imagePath === null
                    || str_starts_with($lockedGame->imagePath, "shading/{$lockedGame->id}/")
                )
            ) {
                $lockedGame->update(['imagePath' => $draft->thumbnail_path]);
            }

            $this->createOrCloneDraftVersion->handle($lockedGame->fresh(), $user);

            return $draft->fresh(['regions']);
        });
    }

    private function assertCompleteDraft(GameVersion $draft): void
    {
        if (
            $draft->original_artwork_path === null
            || $draft->preview_artwork_path === null
            || $draft->thumbnail_path === null
            || $draft->mask_path === null
        ) {
            throw ValidationException::withMessages([
                'artwork' => 'Original artwork, preview, thumbnail, and mask are required before publishing.',
            ]);
        }

        if ($draft->width === null || $draft->height === null) {
            throw ValidationException::withMessages([
                'dimensions' => 'Artwork dimensions are required before publishing.',
            ]);
        }

        if ($draft->regions->isEmpty()) {
            throw ValidationException::withMessages([
                'regions' => 'Add at least one region before publishing.',
            ]);
        }

        if (! $draft->regions->contains(fn ($region): bool => $region->required)) {
            throw ValidationException::withMessages([
                'regions' => 'At least one region must be required.',
            ]);
        }

        if (! is_array($draft->settings) || ! is_array($draft->rewards)) {
            throw ValidationException::withMessages([
                'settings' => 'Game settings and rewards must be configured before publishing.',
            ]);
        }
    }
}
