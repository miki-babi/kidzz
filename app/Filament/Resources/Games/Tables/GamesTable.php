<?php

namespace App\Filament\Resources\Games\Tables;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Models\Game;
use Filament\Actions\Action;
use Filament\Actions\BulkActionGroup;
use Filament\Actions\DeleteBulkAction;
use Filament\Actions\EditAction;
use Filament\Tables\Columns\ImageColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class GamesTable
{
    public static function configure(Table $table): Table
    {
        return $table
            ->columns([
                ImageColumn::make('imagePath')
                    ->label('Thumbnail')
                    ->disk('public')
                    ->square()
                    ->imageHeight(40),
                TextColumn::make('name')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('routePath')
                    ->label('Route path')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('engine')
                    ->label('Game shell')
                    ->badge()
                    ->formatStateUsing(fn (GameEngine $state): string => $state->label())
                    ->sortable(),
                TextColumn::make('status')
                    ->badge()
                    ->formatStateUsing(fn (GameStatus $state): string => $state->label())
                    ->sortable(),
                TextColumn::make('level')
                    ->formatStateUsing(fn (GameLevel $state): string => $state->label())
                    ->sortable(),
                TextColumn::make('category')
                    ->searchable()
                    ->sortable(),
                TextColumn::make('regression_rules')
                    ->label('Regression rules')
                    ->getStateUsing(function ($record): string {
                        $parts = [];

                        if ((int) ($record->hint_penalty_threshold ?? 0) > 0) {
                            $parts[] = 'Hints/'.$record->hint_penalty_threshold;
                        }

                        if ((int) ($record->retry_penalty_threshold ?? 0) > 0) {
                            $parts[] = 'Retries/'.$record->retry_penalty_threshold;
                        }

                        if ($parts === []) {
                            return 'Off';
                        }

                        return implode(' + ', $parts);
                    })
                    ->badge()
                    ->toggleable(isToggledHiddenByDefault: true),
                TextColumn::make('updated_at')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                SelectFilter::make('engine')
                    ->label('Game shell')
                    ->options(collect(GameEngine::cases())->mapWithKeys(
                        fn (GameEngine $engine): array => [$engine->value => $engine->label()],
                    )->all()),
            ])
            ->recordActions([
                Action::make('openShadingBuilder')
                    ->label('Open shading builder')
                    ->icon('heroicon-o-paint-brush')
                    ->url(fn (Game $record): string => route('shading.builder.edit', $record))
                    ->visible(fn (Game $record): bool => $record->engine === GameEngine::Shading),
                Action::make('openTracingBuilder')
                    ->label('Open tracing builder')
                    ->icon('heroicon-o-pencil-square')
                    ->url(fn (Game $record): string => route('tracing.builder.edit', $record))
                    ->visible(fn (Game $record): bool => $record->engine === GameEngine::Tracing),
                EditAction::make(),
            ])
            ->toolbarActions([
                BulkActionGroup::make([
                    DeleteBulkAction::make(),
                ]),
            ]);
    }
}
