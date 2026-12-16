<?php

namespace App\Actions\Games\Shading;

use App\Enums\GameEngine;
use App\Models\Game;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class StoreShadingVoice
{
    public const SLOTS = ['instruction', 'success'];

    /**
     * Store or clear game-level voice clips in the game's voice_config.
     *
     * @param  array{en?: UploadedFile|null, am?: UploadedFile|null}  $clips
     * @param  list<string>  $clearLocales  Locales whose existing clips should be removed.
     */
    public function handle(
        Game $game,
        string $slot,
        array $clips,
        array $clearLocales = [],
    ): Game {
        if ($game->engine !== GameEngine::Shading) {
            throw ValidationException::withMessages([
                'game' => 'Voice can only be stored for a shading game through this action.',
            ]);
        }

        if (! in_array($slot, self::SLOTS, true)) {
            throw ValidationException::withMessages([
                'slot' => 'Voice slot must be instruction or success.',
            ]);
        }

        $clips = array_filter($clips, fn (mixed $clip): bool => $clip instanceof UploadedFile);
        $clearLocales = array_values(array_intersect($clearLocales, ['en', 'am']));

        if ($clips === [] && $clearLocales === []) {
            throw ValidationException::withMessages([
                'voice' => 'Upload at least one voice clip.',
            ]);
        }

        $diskName = (string) config('shading.disk', 'public');
        $disk = Storage::disk($diskName);
        $baseDir = "shading/{$game->id}/voice";
        $written = [];
        $paths = [];

        try {
            foreach ($clips as $locale => $clip) {
                $token = Str::lower(Str::random(40));
                $path = "{$baseDir}/{$slot}-{$locale}-{$token}.mp3";
                $data = file_get_contents($clip->getPathname());

                if ($data === false || ! $disk->put($path, $data)) {
                    throw new RuntimeException('Unable to store the voice clip.');
                }

                $written[] = $path;
                $paths[$locale] = $path;
            }

            return DB::transaction(function () use ($game, $slot, $paths, $diskName, $clearLocales): Game {
                $locked = Game::query()->whereKey($game->id)->lockForUpdate()->firstOrFail();

                $config = is_array($locked->voice_config) ? $locked->voice_config : [];
                $existingSlot = is_array($config[$slot] ?? null) ? $config[$slot] : [];

                $voice = [
                    'en' => $paths['en'] ?? (in_array('en', $clearLocales, true) ? null : ($existingSlot['en'] ?? null)),
                    'am' => $paths['am'] ?? (in_array('am', $clearLocales, true) ? null : ($existingSlot['am'] ?? null)),
                ];

                $previous = array_values(array_filter([
                    isset($paths['en']) || in_array('en', $clearLocales, true) ? ($existingSlot['en'] ?? null) : null,
                    isset($paths['am']) || in_array('am', $clearLocales, true) ? ($existingSlot['am'] ?? null) : null,
                ], fn (mixed $path): bool => is_string($path) && $path !== ''));

                $config[$slot] = $voice;
                $locked->fill(['voice_config' => $config])->save();

                if ($previous !== []) {
                    DB::afterCommit(function () use ($diskName, $previous): void {
                        try {
                            $this->deleteUnreferencedFiles($diskName, $previous);
                        } catch (Throwable $exception) {
                            report($exception);
                        }
                    });
                }

                return $locked->fresh();
            });
        } catch (Throwable $exception) {
            foreach ($written as $path) {
                try {
                    $disk->delete($path);
                } catch (Throwable $cleanupException) {
                    report($cleanupException);
                }
            }

            throw $exception;
        }
    }

    /**
     * @param  list<string>  $paths
     */
    private function deleteUnreferencedFiles(string $diskName, array $paths): void
    {
        $disk = Storage::disk($diskName);

        foreach (array_unique($paths) as $path) {
            $isReferenced = Game::query()
                ->where('voice_config', 'like', '%'.$path.'%')
                ->exists();

            if (! $isReferenced) {
                $disk->delete($path);
            }
        }
    }
}
