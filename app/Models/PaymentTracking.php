<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $plan_type
 * @property bool $is_active
 * @property Carbon|null $starts_at
 * @property Carbon|null $expires_at
 * @property string|null $payment_reference
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read User|null $user
 */
class PaymentTracking extends Model
{
    protected $fillable = [
        'user_id',
        'plan_type',
        'is_active',
        'starts_at',
        'expires_at',
        'payment_reference',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'bool',
            'starts_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isPremium(): bool
    {
        return $this->plan_type === 'premium' && $this->is_active;
    }
}
