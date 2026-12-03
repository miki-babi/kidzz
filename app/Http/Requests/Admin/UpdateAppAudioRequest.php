<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAppAudioRequest extends FormRequest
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
            'background_music' => ['nullable', 'string', 'max:2048'],
            'encouragement_correct' => ['nullable', 'array', $this->uniqueClipKeys()],
            'encouragement_correct.*.key' => ['required', 'string', 'max:64'],
            'encouragement_correct.*.en' => ['required', 'string', 'max:2048'],
            'encouragement_correct.*.am' => ['required', 'string', 'max:2048'],
            'encouragement_wrong' => ['nullable', 'array', $this->uniqueClipKeys()],
            'encouragement_wrong.*.key' => ['required', 'string', 'max:64'],
            'encouragement_wrong.*.en' => ['required', 'string', 'max:2048'],
            'encouragement_wrong.*.am' => ['required', 'string', 'max:2048'],
        ];
    }

    /**
     * Clip keys are the lookup ids the mobile app uses — duplicates would
     * shadow each other, so reject them within each list.
     */
    private function uniqueClipKeys(): ValidationRule
    {
        return new class implements ValidationRule
        {
            public function validate(string $attribute, mixed $value, \Closure $fail): void
            {
                if (! is_array($value)) {
                    return;
                }

                $keys = [];

                foreach ($value as $clip) {
                    if (! is_array($clip)) {
                        continue;
                    }

                    $key = trim((string) ($clip['key'] ?? ''));

                    if ($key === '') {
                        continue;
                    }

                    if (in_array($key, $keys, true)) {
                        $fail("The {$attribute} keys must be unique — \"{$key}\" is repeated.");

                        return;
                    }

                    $keys[] = $key;
                }
            }
        };
    }
}
