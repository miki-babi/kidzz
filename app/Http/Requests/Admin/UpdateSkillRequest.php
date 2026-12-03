<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSkillRequest extends FormRequest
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
        $skill = $this->route('skill');

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('skills', 'slug')->ignore($skill)],
            'description' => ['nullable', 'string'],
            'category' => ['required', 'string', 'max:255'],
            'max_score' => ['required', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'is_scored' => ['required', 'boolean'],
        ];
    }
}
