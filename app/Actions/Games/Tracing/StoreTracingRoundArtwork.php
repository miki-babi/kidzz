<?php

namespace App\Actions\Games\Tracing;

use App\Enums\GameEngine;
use App\Models\Game;
use App\Models\GameVersion;
use App\Models\User;
use GdImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Throwable;

class StoreTracingRoundArtwork
{
    public function __construct(
        private CreateOrCloneDraftVersion $createOrCloneDraftVersion,
    ) {}

    /**
     * @return array{draft: GameVersion, replaced: bool, roundId: string}
     */
    public function handle(
        Game $game,
        User $user,
        string $roundId,
        UploadedFile $artwork,
    ): array {
        if ($game->engine !== GameEngine::Tracing) {
            throw ValidationException::withMessages([
                'game' => 'Artwork can only be stored for a tracing game.',
            ]);
        }

        $min = (int) config('tracing.min_dimension', 100);
        $maxOriginal = (int) config('tracing.max_original_dimension', 4096);
        $maxGameplay = (int) config('tracing.max_gameplay_dimension', 2048);
        $diskName = (string) config('tracing.disk', 'public');
        $disk = Storage::disk($diskName);

        $size = @getimagesize($artwork->getPathname());

        if ($size === false) {
            throw ValidationException::withMessages([
                'artwork' => 'Artwork must be a valid image.',
            ]);
        }

        [$width, $height, $type] = $size;

        if (! in_array($type, [IMAGETYPE_PNG, IMAGETYPE_JPEG, IMAGETYPE_WEBP], true)) {
            throw ValidationException::withMessages([
                'artwork' => 'Artwork must be a PNG, JPEG, or WebP image.',
            ]);
        }

        if ($width < $min || $height < $min) {
            throw ValidationException::withMessages([
                'artwork' => "Artwork must be at least {$min}px on both sides.",
            ]);
        }

        if ($width > $maxOriginal || $height > $maxOriginal) {
            throw ValidationException::withMessages([
                'artwork' => "Artwork may not exceed {$maxOriginal}px on either side.",
            ]);
        }

        $draft = $this->createOrCloneDraftVersion->handle($game, $user);
        $token = Str::lower(Str::random(40));
        $baseDir = "tracing/{$game->id}/v{$draft->version}/rounds/{$roundId}";
        $extension = match ($type) {
            IMAGETYPE_JPEG => 'jpg',
            IMAGETYPE_WEBP => 'webp',
            default => 'png',
        };
        $originalPath = "{$baseDir}/original-{$token}.{$extension}";
        $source = $this->createImageFromUpload($artwork, $type);
        $written = [];

        if (! $source instanceof GdImage) {
            throw ValidationException::withMessages([
                'artwork' => 'Unable to decode the artwork image.',
            ]);
        }

        try {
            $originalData = file_get_contents($artwork->getPathname());

            if ($originalData === false || ! $disk->put($originalPath, $originalData)) {
                throw new RuntimeException('Unable to store the original tracing artwork.');
            }

            $written[] = $originalPath;

            $preview = $this->createDerivative($source, $maxGameplay);
            $previewPath = "{$baseDir}/preview-{$token}.{$preview['extension']}";

            if (! $disk->put($previewPath, $preview['data'])) {
                throw new RuntimeException('Unable to store the gameplay artwork preview.');
            }

            $written[] = $previewPath;

            $thumbnail = $this->createDerivative($source, 256);
            $thumbPath = "{$baseDir}/thumb-{$token}.{$thumbnail['extension']}";

            if (! $disk->put($thumbPath, $thumbnail['data'])) {
                throw new RuntimeException('Unable to store the tracing artwork thumbnail.');
            }

            $written[] = $thumbPath;

            return DB::transaction(function () use (
                $draft,
                $roundId,
                $originalPath,
                $previewPath,
                $thumbPath,
                $preview,
                $diskName,
            ): array {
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
                $replaced = false;

                if ($index === null) {
                    $rounds[] = [
                        'id' => $roundId,
                        'label' => 'Round '.((count($rounds) + 1)),
                        'sortOrder' => count($rounds),
                        'originalArtworkPath' => $originalPath,
                        'previewArtworkPath' => $previewPath,
                        'thumbnailPath' => $thumbPath,
                        'width' => $preview['width'],
                        'height' => $preview['height'],
                        'strokes' => [],
                    ];
                } else {
                    $existing = is_array($rounds[$index]) ? $rounds[$index] : [];
                    $previous = array_filter([
                        $existing['originalArtworkPath'] ?? null,
                        $existing['previewArtworkPath'] ?? null,
                        $existing['thumbnailPath'] ?? null,
                    ]);
                    $replaced = ($existing['previewArtworkPath'] ?? null) !== null;
                    $rounds[$index] = array_merge($existing, [
                        'id' => $roundId,
                        'originalArtworkPath' => $originalPath,
                        'previewArtworkPath' => $previewPath,
                        'thumbnailPath' => $thumbPath,
                        'width' => $preview['width'],
                        'height' => $preview['height'],
                        'strokes' => $replaced ? [] : ($existing['strokes'] ?? []),
                    ]);
                }

                $editorState['rounds'] = array_values($rounds);
                $locked->fill([
                    'editor_state' => $editorState,
                    'revision' => $locked->revision + 1,
                ])->save();

                $superseded = array_values(array_diff(
                    $previous,
                    [$originalPath, $previewPath, $thumbPath],
                ));

                if ($superseded !== []) {
                    DB::afterCommit(function () use ($diskName, $superseded): void {
                        try {
                            $this->deleteUnreferencedFiles($diskName, $superseded);
                        } catch (Throwable $exception) {
                            report($exception);
                        }
                    });
                }

                return [
                    'draft' => $locked->fresh(),
                    'replaced' => $replaced,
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
        } finally {
            imagedestroy($source);
        }
    }

    private function createImageFromUpload(UploadedFile $artwork, int $type): ?GdImage
    {
        return match ($type) {
            IMAGETYPE_PNG => @imagecreatefrompng($artwork->getPathname()) ?: null,
            IMAGETYPE_JPEG => @imagecreatefromjpeg($artwork->getPathname()) ?: null,
            IMAGETYPE_WEBP => function_exists('imagecreatefromwebp')
                ? (@imagecreatefromwebp($artwork->getPathname()) ?: null)
                : null,
            default => null,
        };
    }

    /**
     * @return array{width: int, height: int, data: string, extension: string}
     */
    private function createDerivative(GdImage $source, int $maxSide): array
    {
        $sourceWidth = imagesx($source);
        $sourceHeight = imagesy($source);
        $scale = min(1, $maxSide / max($sourceWidth, $sourceHeight));
        $width = max(1, (int) round($sourceWidth * $scale));
        $height = max(1, (int) round($sourceHeight * $scale));
        $canvas = imagecreatetruecolor($width, $height);

        if (! $canvas instanceof GdImage) {
            throw new RuntimeException('Unable to allocate an image processing canvas.');
        }

        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);
        $transparent = imagecolorallocatealpha($canvas, 0, 0, 0, 127);
        imagefilledrectangle($canvas, 0, 0, $width, $height, $transparent);
        imagealphablending($canvas, true);
        imagecopyresampled(
            $canvas,
            $source,
            0,
            0,
            0,
            0,
            $width,
            $height,
            $sourceWidth,
            $sourceHeight,
        );
        imagealphablending($canvas, false);
        imagesavealpha($canvas, true);

        try {
            if (function_exists('imagewebp')) {
                ob_start();
                $encoded = imagewebp($canvas, null, 85);
                $data = ob_get_clean();

                if ($encoded && is_string($data) && $data !== '') {
                    return [
                        'width' => $width,
                        'height' => $height,
                        'data' => $data,
                        'extension' => 'webp',
                    ];
                }
            }

            ob_start();
            $encoded = imagepng($canvas, null, 6);
            $data = ob_get_clean();

            if (! $encoded || ! is_string($data) || $data === '') {
                throw new RuntimeException('Unable to encode an artwork derivative.');
            }

            return [
                'width' => $width,
                'height' => $height,
                'data' => $data,
                'extension' => 'png',
            ];
        } finally {
            imagedestroy($canvas);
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
                ->where(function ($query) use ($path): void {
                    $query
                        ->where('original_artwork_path', $path)
                        ->orWhere('preview_artwork_path', $path)
                        ->orWhere('thumbnail_path', $path)
                        ->orWhere('editor_state', 'like', '%'.$path.'%');
                })
                ->exists();

            if (! $isReferenced) {
                $disk->delete($path);
            }
        }
    }
}
