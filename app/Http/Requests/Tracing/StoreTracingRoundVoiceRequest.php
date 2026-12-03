<?php

namespace App\Http\Requests\Tracing;

use App\Models\Game;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class StoreTracingRoundVoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        $game = $this->route('game');

        return $game instanceof Game
            && ($this->user()?->can('manage', $game) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKb = (int) config('tracing.max_upload_kilobytes', 10240);

        return [
            'round_id' => ['required', 'string', 'max:64'],
            'voice_en' => [
                'required_without_all:voice_am,clear_en,clear_am',
                'nullable',
                File::types(['mp3'])->max($maxKb),
            ],
            'voice_am' => [
                'required_without_all:voice_en,clear_en,clear_am',
                'nullable',
                File::types(['mp3'])->max($maxKb),
            ],
            'clear_en' => ['sometimes', 'boolean'],
            'clear_am' => ['sometimes', 'boolean'],
        ];
    }
}
