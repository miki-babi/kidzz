<?php

namespace App\Http\Requests\Api;

use App\Models\SyncedEvent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSyncEventsRequest extends FormRequest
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
            'events' => ['required', 'array', 'min:1', 'max:200'],
            'events.*.client_event_id' => ['required', 'string', 'min:8', 'max:64'],
            'events.*.type' => ['required', 'string', Rule::in([
                SyncedEvent::TYPE_GAME_RESULT,
                SyncedEvent::TYPE_HINT_USED,
                SyncedEvent::TYPE_ONBOARDING_COMPLETED,
                SyncedEvent::TYPE_SHADING_RESULT,
                SyncedEvent::TYPE_CONTROLS_UPDATED,
            ])],
            'events.*.occurred_at' => ['required', 'date'],
            'events.*.payload' => ['required', 'array'],
        ];
    }
}
