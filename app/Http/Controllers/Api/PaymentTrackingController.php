<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PaymentTracking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentTrackingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $trackings = PaymentTracking::query()
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'trackings' => $trackings,
        ]);
    }

    public function store(Request $request): JsonResponse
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

    public function update(Request $request, PaymentTracking $paymentTracking): JsonResponse
    {
        abort_unless($paymentTracking->user_id === $request->user()->id, 403);

        $validated = $request->validate([
            'plan_type' => ['required', Rule::in(['free', 'premium'])],
            'is_active' => ['required', 'boolean'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'payment_reference' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string'],
        ]);

        $paymentTracking->update($validated);

        return response()->json([
            'message' => 'Payment tracking updated successfully.',
            'tracking' => $paymentTracking->refresh(),
        ]);
    }
}
