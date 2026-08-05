<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaymentTracking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentController extends Controller
{
    /**
     * Return the demo checkout metadata for the mobile app.
     */
    public function create(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'game' => null,
            'price' => 9.99,
            'has_active_account' => $user !== null && $this->hasActivePremium($user->id),
        ]);
    }

    /**
     * Complete the demo payment and mark the account premium.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'cardholder_name' => ['required', 'string'],
            'email' => ['required', 'string'],
            'card_number' => ['required', 'string'],
            'expiry' => ['required', 'string'],
            'cvc' => ['required', 'string'],
        ]);

        $user = $request->user();

        $tracking = PaymentTracking::updateOrCreate(
            ['user_id' => $user->id],
            [
                'plan_type' => 'premium',
                'is_active' => true,
                'starts_at' => now(),
                'expires_at' => now()->addYear(),
                'payment_reference' => 'DEMO-PAY-'.$user->id,
                'notes' => 'Demo payment completed via fake checkout.',
            ],
        );

        return response()->json([
            'message' => 'Payment completed. Your premium access is now active.',
            'tracking' => $tracking,
        ]);
    }

    /**
     * Return the payment trackings for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        $trackings = PaymentTracking::query()
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json($trackings);
    }

    /**
     * Create a payment tracking row for the authenticated user.
     */
    public function storeTracking(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'plan_type' => ['required', Rule::in(['free', 'premium'])],
            'is_active' => ['required', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $tracking = PaymentTracking::create([
            ...$validated,
            'user_id' => $request->user()->id,
        ]);

        return response()->json([
            'message' => 'Payment tracking created successfully.',
            'tracking' => $tracking,
        ], 201);
    }

    private function hasActivePremium(int $userId): bool
    {
        return PaymentTracking::query()
            ->where('user_id', $userId)
            ->where('plan_type', 'premium')
            ->where('is_active', true)
            ->exists();
    }
}
