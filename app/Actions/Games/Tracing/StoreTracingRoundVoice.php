<?php

namespace App\Actions\Games\Tracing;

use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Throwable;

class StoreTracingRoundVoice
{
    public function __construct(
        private CreateOrCloneDraftVersion $createOrCloneDraftVersion,
    ) {}

    /**
     * @param  array{en?: UploadedFile|null, am?: UploadedFile|null}  $clips
     * @param  list<string>  $clearLocales  Locales whose existing clips should be removed.
     * @return array{draft: GameVersion, roundId: string}
     */
    public function handle(
        Game $game,
        User $user,
        string $roundId,
        array $clips,
        array $clearLocales = [],
    ): array {
        if ($game->engine !== GameEngine::Tracing) {
            throw ValidationException::withMessages([
                'game' => 'Round voice can only be stored for a tracing game.',
            ]);
        }

        $clips = array_filter($clips, fn (mixed $clip): bool => $clip instanceof UploadedFile);
        $clearLocales = array_values(array_intersect($clearLocales, ['en', 'am']));

        if ($clips === [] && $clearLocales === []) {
            throw ValidationException::withMessages([
                'voice' => 'Upload at least one voice clip.',
            ]);
        }

        $diskName = (string) config('tracing.disk', 'public');
        $disk = Storage::disk($diskName);
        $draft = $this->createOrCloneDraftVersion->handle($game, $user);
        $baseDir = "tracing/{$game->id}/v{$draft->version}/rounds/{$roundId}";
        $written = [];
        $paths = [];

        try {
            foreach ($clips as $locale => $clip) {
                $token = Str::lower(Str::random(40));
                $path = "{$baseDir}/voice-{$locale}-{$token}.mp3";
                $data = file_get_contents($clip->getPathname());

                if ($data === false || ! $disk->put($path, $data)) {
                    throw new RuntimeException('Unable to store the round voice clip.');
                }

                $written[] = $path;
                $paths[$locale] = $path;
            }

            return DB::transaction(function () use ($draft, $roundId, $paths, $diskName, $clearLocales): array {
                $locked = GameVersion::query()->whereKey($draft->id)->lockForUpdate()->firstOrFail();

                if (! $locked->isDraft()) {
                    throw new ConflictHttpException('The selected game version is no longer a draft.');
                }

                $editorState = is_array($locked->editor_state)
                    ? $locked->editor_state
                    : ['rounds' => [], 'settings' => ['hitRadius' => 12]];
                $rounds = is_array($editorState['rounds'] ?? null) ? $editorState['rounds'] : [];
                $index = null;

                foreach ($rounds as $i => $round) {
                    if (is_array($round) && ($round['id'] ?? null) === $roundId) {
                        $index = $i;
                        break;
                    }
                }

                $previous = [];

                if ($index === null) {
                    $rounds[] = [
                        'id' => $roundId,
                        'label' => 'Round '.((count($rounds) + 1)),
                        'sortOrder' => count($rounds),
                        'strokes' => [],
                    ];
                    $index = count($rounds) - 1;
                }

                $existing = is_array($rounds[$index]) ? $rounds[$index] : [];
                $existingVoice = is_array($existing['voice'] ?? null) ? $existing['voice'] : [];

                $voice = [
                    'en' => $paths['en'] ?? (in_array('en', $clearLocales, true) ? null : ($existingVoice['en'] ?? null)),
                    'am' => $paths['am'] ?? (in_array('am', $clearLocales, true) ? null : ($existingVoice['am'] ?? null)),
                ];

                $previous = array_values(array_filter([
                    isset($paths['en']) || in_array('en', $clearLocales, true) ? ($existingVoice['en'] ?? null) : null,
                    isset($paths['am']) || in_array('am', $clearLocales, true) ? ($existingVoice['am'] ?? null) : null,
                ]));

                $rounds[$index] = array_merge($existing, ['voice' => $voice]);
                $editorState['rounds'] = array_values($rounds);
                $locked->fill([
                    'editor_state' => $editorState,
                    'revision' => $locked->revision + 1,
                ])->save();

                if ($previous !== []) {
                    DB::afterCommit(function () use ($diskName, $previous): void {
                        try {
                            $this->deleteUnreferencedFiles($diskName, $previous);
                        } catch (Throwable $exception) {
                            report($exception);
                        }
                    });
                }

                return [
                    'draft' => $locked->fresh(),
                    'roundId' => $roundId,
                ];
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
            $isReferenced = GameVersion::query()
                ->where('editor_state', 'like', '%'.$path.'%')
                ->orWhere('definition_json', 'like', '%'.$path.'%')
                ->exists();

            if (! $isReferenced) {
                $disk->delete($path);
            }
        }
    }
}
