<?php

namespace App\Http\Resources\Api\V1;

use App\Support\OnboardingWizardPayload;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OnboardingWizardResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return OnboardingWizardPayload::toArray();
    }
}
