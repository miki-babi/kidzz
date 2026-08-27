<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class VerifySpokenPhraseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKilobytes = max(1, (int) config('voice.max_upload_kilobytes', 10240));
        /** @var list<string> $extensions */
        $extensions = config('voice.allowed_extensions', ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'webm']);

        return [
            'audio' => [
                'required',
                File::types($extensions)->max($maxKilobytes),
            ],
            'game_id' => ['required', 'integer', 'exists:games,id'],
            'round_index' => ['required', 'integer', 'min:0'],
        ];
    }
}
