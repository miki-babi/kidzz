<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class StoreGameResultRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'score' => 'required|integer|min:0|max:100',
            'duration' => 'required|integer|min:0',
            'hint_count' => 'nullable|integer|min:0',
            'retry_count' => 'nullable|integer|min:0',
        ];
    }
}
