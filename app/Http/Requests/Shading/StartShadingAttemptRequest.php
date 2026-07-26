<?php

namespace App\Http\Requests\Shading;

use Illuminate\Foundation\Http\FormRequest;

class StartShadingAttemptRequest extends FormRequest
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
        return [];
    }
}
