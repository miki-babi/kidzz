<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class SpeechToTextFailedException extends Exception
{
    public function __construct(string $message = 'Unable to transcribe audio.', int $code = 0, ?Throwable $previous = null)
    {
        parent::__construct($message, $code, $previous);
    }

    public function render(Request $request): JsonResponse
    {
        return response()->json([
            'message' => 'Voice verification is temporarily unavailable.',
            'code' => 'voice_unavailable',
        ], 502);
    }
}
