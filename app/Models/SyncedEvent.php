<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $client_event_id
 * @property string $type
 * @property array<string, mixed> $payload
 * @property Carbon|null $occurred_at
 */
class SyncedEvent extends Model
{
    public const TYPE_ONBOARDING_COMPLETED = 'onboarding_completed';

    public const TYPE_GAME_RESULT = 'game_result';

    public const TYPE_HINT_USED = 'hint_used';

    public const TYPE_SHADING_RESULT = 'shading_result';

    public const TYPE_CONTROLS_UPDATED = 'controls_updated';

    protected $fillable = [
        'user_id',
        'client_event_id',
        'type',
        'payload',
        'occurred_at',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'occurred_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
