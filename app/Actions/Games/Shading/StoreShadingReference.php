<?php

namespace App\Actions\Games\Shading;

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

class StoreShadingReference
{
    public function __construct(
        private CreateOrCloneDraftVersion $createOrCloneDraftVersion,
    ) {}

    /**
     * @return array{draft: GameVersion, replaced: bool}
     */
    public function handle(Game $game, User $user, UploadedFile $reference): array
    {
        if ($game->engine !== GameEngine::Shading) {
            throw ValidationException::withMessages([
                'game' => 'Reference images can only be stored for a shading game.',
            ]);
        }

        $min = (int) config('shading.min_dimension', 500);
        $maxOriginal = (int) config('shading.max_original_dimension', 4096);
        $maxGameplay = (int) config('shading.max_gameplay_dimension', 2048);
        $diskName = (string) config('shading.disk', 'public');
        $disk = Storage::disk($diskName);

        $size = @getimagesize($reference->getPathname());

        if ($size === false || ($size[2] ?? null) !== IMAGETYPE_PNG) {
            throw ValidationException::withMessages([
                'reference' => 'Reference image must be a valid PNG.',
            ]);
        }

        [$width, $height] = $size;

        if ($width < $min || $height < $min) {
            throw ValidationException::withMessages([
                'reference' => "Reference image must be at least {$min}px on both sides.",
            ]);
        }

        if ($width > $maxOriginal || $height > $maxOriginal) {
            throw ValidationException::withMessages([
                'reference' => "Reference image may not exceed {$maxOriginal}px on either side.",
            ]);
        }

        $draft = $this->createOrCloneDraftVersion->handle($game, $user);
        $token = Str::lower(Str::random(40));
        $baseDir = "shading/{$game->id}/v{$draft->version}";
        $source = @imagecreatefrompng($reference->getPathname());
        $written = [];

        if (! $source instanceof GdImage) {
            throw ValidationException::withMessages([
                'reference' => 'Unable to decode the PNG reference image.',
            ]);
        }

        try {
            $display = $this->createDerivative($source, $maxGameplay);
            $referencePath = "{$baseDir}/reference-{$token}.{$display['extension']}";

            if (! $disk->put($referencePath, $display['data'])) {
                throw new RuntimeException('Unable to store the shading reference image.');
            }

            $written[] = $referencePath;

            return DB::transaction(function () use (
                $draft,
                $referencePath,
                $diskName,
            ): array {
                $locked = GameVersion::query()->whereKey($draft->id)->lockForUpdate()->firstOrFail();

                if (! $locked->isDraft()) {
                    throw new ConflictHttpException('The selected game version is no longer a draft.');
                }

                $replaced = $locked->reference_image_path !== null;
                $previous = array_filter([$locked->reference_image_path]);

                $locked->fill([
                    'reference_image_path' => $referencePath,
                    'revision' => $locked->revision + 1,
                ]);
                $locked->save();

                $superseded = array_values(array_diff($previous, [$referencePath]));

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
                    'draft' => $locked->fresh('regions'),
                    'replaced' => $replaced,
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
                throw new RuntimeException('Unable to encode a reference image derivative.');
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
                        ->orWhere('mask_path', $path)
                        ->orWhere('reference_image_path', $path);
                })
                ->exists();

            if (! $isReferenced) {
                $disk->delete($path);
            }
        }
    }
}
