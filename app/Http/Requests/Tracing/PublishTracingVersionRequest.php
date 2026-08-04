<?php

namespace App\Http\Requests\Tracing;

use App\Models\Game;
use Illuminate\Foundation\Http\FormRequest;

class PublishTracingVersionRequest extends FormRequest
{
    public function authorize(): bool
    {
        $game = $this->route('game');

        return $game instanceof Game
            && ($this->user()?->can('publish', $game) ?? false);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [];
    }
}
