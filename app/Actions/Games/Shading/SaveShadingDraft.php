<?php

namespace App\Actions\Games\Shading;

use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameRegion;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Throwable;

class SaveShadingDraft
{
    /**
     * @param  array{
     *     revision: int,
     *     editor_state: array<string, mixed>,
     *     settings: array<string, mixed>,
     *     rewards: array<string, mixed>,
     *     regions: list<array<string, mixed>>
     * }  $payload
     */
    public function handle(
        Game $game,
        User $user,
        array $payload,
        ?UploadedFile $mask = null,
    ): GameVersion {
        if ($game->engine !== GameEngine::Shading) {
            throw ValidationException::withMessages([
                'game' => 'Drafts can only be saved for a shading game.',
            ]);
        }

        $diskName = (string) config('shading.disk', 'public');
        $disk = Storage::disk($diskName);
        $newMaskPath = null;

        try {
            return DB::transaction(function () use (
                $game,
                $payload,
                $mask,
                $disk,
                $diskName,
                &$newMaskPath,
            ): GameVersion {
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

                $previousMaskPath = $draft->mask_path;

                if ($mask instanceof UploadedFile) {
                    $newMaskPath = $this->storeMask($game, $draft, $mask, $disk);
                    $draft->mask_path = $newMaskPath;
                }

                $draft->regions()->delete();

                foreach ($payload['regions'] as $index => $region) {
                    GameRegion::query()->create([
                        'game_version_id' => $draft->id,
                        'key' => (string) $region['key'],
                        'name' => (string) $region['name'],
                        'mask_color' => strtolower((string) $region['mask_color']),
                        'target_color' => strtolower((string) $region['target_color']),
                        'required' => (bool) $region['required'],
                        'required_coverage' => (float) $region['required_coverage'],
                        'color_tolerance' => (int) $region['color_tolerance'],
                        'hint' => $region['hint'] ?? null,
                        'points' => (int) $region['points'],
                        'sort_order' => (int) ($region['sort_order'] ?? $index),
                        'pixel_count' => (int) ($region['pixel_count'] ?? 0),
                        'bounds_json' => null,
                    ]);
                }

                $draft->fill([
                    'editor_state' => $payload['editor_state'],
                    'settings' => $payload['settings'],
                    'rewards' => $payload['rewards'],
                    'revision' => $draft->revision + 1,
                ])->save();

                if (
                    $previousMaskPath !== null
                    && $previousMaskPath !== $newMaskPath
                    && $newMaskPath !== null
                ) {
                    DB::afterCommit(function () use ($diskName, $previousMaskPath): void {
                        try {
                            $this->deleteIfUnreferenced($diskName, $previousMaskPath);
                        } catch (Throwable $exception) {
                            report($exception);
                        }
                    });
                }

                return $draft->load('regions');
            });
        } catch (Throwable $exception) {
            if ($newMaskPath !== null) {
                try {
                    $disk->delete($newMaskPath);
                } catch (Throwable $cleanupException) {
                    report($cleanupException);
                }
            }

            throw $exception;
        }
    }

    private function storeMask(
        Game $game,
        GameVersion $draft,
        UploadedFile $mask,
        FilesystemAdapter $disk,
    ): string {
        if ($draft->width === null || $draft->height === null) {
            throw ValidationException::withMessages([
                'mask' => 'Upload artwork before saving a region mask.',
            ]);
        }

        $size = @getimagesize($mask->getPathname());

        if ($size === false || ($size[2] ?? null) !== IMAGETYPE_PNG) {
            throw ValidationException::withMessages([
                'mask' => 'The region mask must be a valid PNG image.',
            ]);
        }

        if ($size[0] !== $draft->width || $size[1] !== $draft->height) {
            throw ValidationException::withMessages([
                'mask' => 'Mask dimensions must match the gameplay artwork dimensions.',
            ]);
        }

        $data = file_get_contents($mask->getPathname());

        if ($data === false) {
            throw new RuntimeException('Unable to read the uploaded region mask.');
        }

        $token = Str::lower(Str::random(40));
        $path = "shading/{$game->id}/v{$draft->version}/mask-{$token}.png";

        if (! $disk->put($path, $data)) {
            throw new RuntimeException('Unable to store the shading region mask.');
        }

        return $path;
    }

    private function deleteIfUnreferenced(string $diskName, string $path): void
    {
        if (GameVersion::query()->where('mask_path', $path)->exists()) {
            return;
        }

        Storage::disk($diskName)->delete($path);
    }
}
