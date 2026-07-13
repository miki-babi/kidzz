<?php

namespace App\Filament\Resources\Games\Pages;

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
        return $this->normalizeMatchingEngineData($data);
    }
}
