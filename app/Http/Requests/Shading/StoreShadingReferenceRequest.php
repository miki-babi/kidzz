<?php

namespace App\Http\Requests\Shading;

use App\Models\Game;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

class StoreShadingReferenceRequest extends FormRequest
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
        $maxKb = (int) config('shading.max_upload_kilobytes', 10240);

        return [
            'reference' => [
                'required',
                File::image()
                    ->types(['png'])
                    ->max($maxKb),
            ],
        ];
    }
}
