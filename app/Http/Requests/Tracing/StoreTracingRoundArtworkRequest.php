<?php

namespace App\Http\Requests\Tracing;

use App\Models\Game;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class StoreTracingRoundArtworkRequest extends FormRequest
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
            'artwork' => [
                'required',
                File::image()
                    ->types(['png', 'jpg', 'jpeg', 'webp'])
                    ->max($maxKb),
            ],
        ];
    }
}
