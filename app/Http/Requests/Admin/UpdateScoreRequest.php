<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateScoreRequest extends FormRequest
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
        $score = $this->route('score');

        return [
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'skill_id' => [
                'required',
                'integer',
                'exists:skills,id',
                Rule::unique('scores', 'skill_id')
                    ->where(fn ($query) => $query->where('user_id', $this->input('user_id')))
                    ->ignore($score),
            ],
            'score' => ['required', 'integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'skill_id.unique' => 'This user already has a score for that skill — edit the existing score instead.',
        ];
    }
}
