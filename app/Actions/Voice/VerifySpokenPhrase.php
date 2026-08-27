<?php

namespace App\Actions\Voice;

use App\Contracts\SpeechToText;
use App\Exceptions\SpeechToTextFailedException;
use App\Models\Game;
use App\Support\SpeechConfigPresenter;
use App\Support\SpokenPhraseMatcher;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class VerifySpokenPhrase
{
    public function __construct(
        private SpeechToText $speechToText,
        private SpokenPhraseMatcher $matcher,
    ) {}

    /**
     * @return array{match: 'yes'|'no', matched: bool, heard: string}
     */
    public function handle(UploadedFile $audio, Game $game, int $roundIndex): array
    {
        $round = SpeechConfigPresenter::roundAt($game->speech_config, $roundIndex);

        if ($round === null) {
            throw ValidationException::withMessages([
                'round_index' => 'This speech round is not configured.',
            ]);
        }

        Log::info('voice.verify started', [
            'user_id' => Auth::id(),
            'game_id' => $game->id,
            'round_index' => $roundIndex,
            'language' => $round['language'],
            'mime' => $audio->getClientMimeType() ?: $audio->getMimeType(),
            'size' => $audio->getSize(),
            'hasab_token_configured' => filled(config('hasabai.token')),
        ]);

        $disk = (string) config('voice.disk', 'local');
        $directory = (string) config('voice.directory', 'voice-verify');
        $path = $audio->store($directory, $disk);

        if (! is_string($path) || $path === '') {
            Log::error('voice.verify failed', [
                'reason' => 'Unable to store the uploaded audio.',
            ]);

            throw new SpeechToTextFailedException('Unable to store the uploaded audio.');
        }

        $absolutePath = Storage::disk($disk)->path($path);

        try {
            $heard = $this->speechToText->transcribe($absolutePath, $round['language']);
            $matched = $this->matcher->matches(
                $heard,
                $round['intended_text'],
                (int) config('voice.match_threshold', 80),
            );

            Log::info('voice.verify succeeded', [
                'game_id' => $game->id,
                'round_index' => $roundIndex,
                'matched' => $matched,
            ]);

            return [
                'match' => $matched ? 'yes' : 'no',
                'matched' => $matched,
                'heard' => $heard,
            ];
        } catch (SpeechToTextFailedException $exception) {
            Log::error('voice.verify failed', [
                'reason' => $exception->getMessage(),
            ]);

            throw $exception;
        } catch (Throwable $exception) {
            Log::error('voice.verify failed', [
                'reason' => $exception->getMessage(),
            ]);

            throw new SpeechToTextFailedException(
                $exception->getMessage(),
                previous: $exception,
            );
        } finally {
            Storage::disk($disk)->delete($path);
        }
    }
}
