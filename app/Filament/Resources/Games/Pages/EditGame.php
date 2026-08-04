<?php

namespace App\Filament\Resources\Games\Pages;

use App\Enums\GameEngine;
use App\Filament\Resources\Games\Concerns\NormalizesMatchingEngineData;
use App\Filament\Resources\Games\GameResource;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Resources\Pages\EditRecord;

class EditGame extends EditRecord
{
    use NormalizesMatchingEngineData;

    protected static string $resource = GameResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('openShadingBuilder')
                ->label('Open shading builder')
                ->icon('heroicon-o-paint-brush')
                ->url(fn (): string => route('shading.builder.edit', $this->getRecord()))
                ->visible(fn (): bool => $this->getRecord()->engine === GameEngine::Shading),
            Action::make('openTracingBuilder')
                ->label('Open tracing builder')
                ->icon('heroicon-o-pencil-square')
                ->url(fn (): string => route('tracing.builder.edit', $this->getRecord()))
                ->visible(fn (): bool => $this->getRecord()->engine === GameEngine::Tracing),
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
