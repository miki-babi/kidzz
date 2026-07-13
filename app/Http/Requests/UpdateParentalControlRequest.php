<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateParentalControlRequest extends FormRequest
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
        return [
            'schedule_enabled' => ['required', 'boolean'],
            'schedule_windows' => [
                Rule::requiredIf(fn (): bool => $this->boolean('schedule_enabled')),
                'nullable',
                'array',
                'min:1',
                'max:5',
            ],
            'schedule_windows.*.start' => [
                Rule::requiredIf(fn (): bool => $this->boolean('schedule_enabled')),
                'nullable',
                'date_format:H:i',
            ],
            'schedule_windows.*.end' => [
                Rule::requiredIf(fn (): bool => $this->boolean('schedule_enabled')),
                'nullable',
                'date_format:H:i',
            ],
            'daily_limit_enabled' => ['required', 'boolean'],
            'daily_limit_minutes' => [
                Rule::requiredIf(fn (): bool => $this->boolean('daily_limit_enabled')),
                'nullable',
                'integer',
                'min:1',
                'max:240',
            ],
            'timezone' => ['required', 'timezone:all'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            if (! $this->boolean('schedule_enabled')) {
                return;
            }

            $windows = $this->input('schedule_windows', []);

            if (! is_array($windows) || $windows === []) {
                $validator->errors()->add(
                    'schedule_windows',
                    'Add at least one play window when the schedule is enabled.',
                );

                return;
            }

            foreach ($windows as $index => $window) {
                if (! is_array($window)) {
                    continue;
                }

                $start = $window['start'] ?? null;
                $end = $window['end'] ?? null;

                if ($start !== null && $start === $end) {
                    $validator->errors()->add(
                        "schedule_windows.{$index}.end",
                        'The end time must be different from the start time.',
                    );
                }
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'schedule_windows.required' => 'Add at least one play window when the schedule is enabled.',
            'schedule_windows.min' => 'Add at least one play window when the schedule is enabled.',
            'schedule_windows.max' => 'You can add up to 5 play windows.',
            'daily_limit_minutes.required' => 'Set a daily limit in minutes when the daily limit is enabled.',
            'schedule_windows.*.start.required' => 'Choose a start time for each play window.',
            'schedule_windows.*.end.required' => 'Choose an end time for each play window.',
        ];
    }
}
