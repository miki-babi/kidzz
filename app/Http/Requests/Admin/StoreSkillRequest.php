<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreSkillRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:skills,slug'],
            'description' => ['nullable', 'string'],
            'category' => ['required', 'string', 'max:255'],
            'max_score' => ['required', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'is_scored' => ['required', 'boolean'],
        ];
    }
}
