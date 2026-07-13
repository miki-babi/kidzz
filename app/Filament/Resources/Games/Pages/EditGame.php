<?php

namespace App\Filament\Resources\Games\Pages;

use App\Filament\Resources\Games\Concerns\NormalizesMatchingEngineData;
use App\Filament\Resources\Games\GameResource;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditGame extends EditRecord
{
    use NormalizesMatchingEngineData;

    protected static string $resource = GameResource::class;

    protected function getHeaderActions(): array
    {
        return [
            DeleteAction::make(),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    protected function mutateFormDataBeforeSave(array $data): array
    {
        return $this->normalizeMatchingEngineData($data);
    }
}
