<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\ValidatesGamePayload;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreGameRequest extends FormRequest
{
    use ValidatesGamePayload;

    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    protected function prepareForValidation(): void
    {
        $this->prepareGamePayloadForValidation();
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return $this->gameRules(updating: false);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->gameMessages();
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(fn (Validator $after) => $this->validateGameStructure($after));
    }
}
