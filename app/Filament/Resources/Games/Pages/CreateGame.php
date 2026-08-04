<?php

namespace App\Filament\Resources\Games\Pages;

use App\Enums\GameEngine;
use App\Filament\Resources\Games\Concerns\NormalizesMatchingEngineData;
use App\Filament\Resources\Games\GameResource;
use Filament\Resources\Pages\CreateRecord;

class CreateGame extends CreateRecord
{
    use NormalizesMatchingEngineData;

    protected static string $resource = GameResource::class;

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['created_by'] = auth()->id();

        return $this->normalizeMatchingEngineData($data);
    }

    protected function getRedirectUrl(): string
    {
        if ($this->getRecord()->engine === GameEngine::Shading) {
            return route('shading.builder.edit', $this->getRecord());
        }

        if ($this->getRecord()->engine === GameEngine::Tracing) {
            return route('tracing.builder.edit', $this->getRecord());
        }

        return parent::getRedirectUrl();
    }
}
