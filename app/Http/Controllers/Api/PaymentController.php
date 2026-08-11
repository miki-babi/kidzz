<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaymentTracking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function checkout(Request $request): JsonResponse
    {
        $user = $request->user();

        $hasActiveAccount = $user !== null
            && $user->paymentTrackings()
                ->where('plan_type', 'premium')
                ->where('is_active', true)
                ->exists();

        return response()->json([
            'game' => null,
            'price' => 9.99,
            'has_active_account' => $hasActiveAccount,
        ]);
    }

    /**
     * Complete the demo payment and mark the account premium.
     */
    public function store(Request $request): JsonResponse
    {
        Log::info('API demo payment submit started.', [
            'user_id' => $request->user()?->id,
            'payload_keys' => array_keys($request->all()),
        ]);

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
}
