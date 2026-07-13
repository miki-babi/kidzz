<?php

namespace App\Filament\Resources\Games\Schemas;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Models\Skill;
use App\Rules\NumericRangeString;
use App\Rules\TargetSkillScores;
use Filament\Forms\Components\ColorPicker;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Placeholder;
use Filament\Forms\Components\Repeater;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Components\Fieldset;
use Filament\Schemas\Components\Tabs;
use Filament\Schemas\Components\Tabs\Tab;
use Filament\Schemas\Components\Utilities\Get;
use Filament\Schemas\Schema;

class GameForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Tabs::make('Game')
                    ->tabs([
                        Tab::make('Basic')
                            ->schema([
                                TextInput::make('name')
                                    ->required()
                                    ->maxLength(255),
                                Textarea::make('description')
                                    ->columnSpanFull(),
                                TextInput::make('routePath')
                                    ->label('Route path')
                                    ->required()
                                    ->unique(ignoreRecord: true)
                                    ->maxLength(255),
                                Select::make('engine')
                                    ->label('Game engine')
                                    ->options(collect(GameEngine::cases())->mapWithKeys(
                                        fn (GameEngine $engine): array => [$engine->value => $engine->label()],
                                    )->all())
                                    ->default(GameEngine::React->value)
                                    ->required()
                                    ->live(),
                                FileUpload::make('imagePath')
                                    ->label('Thumbnail')
                                    ->image()
                                    ->disk('public')
                                    ->directory('games/thumbnails')
                                    ->visibility('public')
                                    ->imageEditor(),
                                TextInput::make('category')
                                    ->maxLength(255),
                                Select::make('status')
                                    ->options(collect(GameStatus::cases())->mapWithKeys(
                                        fn (GameStatus $status): array => [$status->value => $status->label()],
                                    )->all())
                                    ->default(GameStatus::Active->value)
                                    ->required(),
                                Select::make('level')
                                    ->options(collect(GameLevel::cases())->mapWithKeys(
                                        fn (GameLevel $level): array => [$level->value => $level->label()],
                                    )->all())
                                    ->default(GameLevel::One->value)
                                    ->required(),
                                TextInput::make('min_age')
                                    ->label('Minimum age')
                                    ->numeric()
                                    ->minValue(0)
                                    ->maxValue(255)
                                    ->nullable(),
                                TextInput::make('max_age')
                                    ->label('Maximum age')
                                    ->numeric()
                                    ->minValue(0)
                                    ->maxValue(255)
                                    ->gte('min_age')
                                    ->nullable(),
                            ]),
                        Tab::make('Matching')
                            ->visible(fn (Get $get): bool => $get('engine') === GameEngine::Matching->value)
                            ->schema([
                                TextInput::make('matching_config.instruction')
                                    ->label('Instruction')
                                    ->required(fn (Get $get): bool => $get('engine') === GameEngine::Matching->value)
                                    ->default('Drag the matching piece')
                                    ->maxLength(255),
                                Select::make('matching_config.skill')
                                    ->label('Skill')
                                    ->options(fn (): array => Skill::query()
                                        ->where('is_active', true)
                                        ->orderBy('name')
                                        ->pluck('name', 'slug')
                                        ->all())
                                    ->searchable()
                                    ->preload()
                                    ->default('matching')
                                    ->required(fn (Get $get): bool => $get('engine') === GameEngine::Matching->value),
                                Repeater::make('matching_config.rounds')
                                    ->label('Rounds')
                                    ->schema([
                                        Fieldset::make('Center (drag source)')
                                            ->schema([
                                                TextInput::make('center.label')
                                                    ->label('Label')
                                                    ->required()
                                                    ->maxLength(255),
                                                Select::make('center.type')
                                                    ->label('Type')
                                                    ->options([
                                                        'image' => 'Image',
                                                        'color' => 'Color',
                                                    ])
                                                    ->default('image')
                                                    ->required()
                                                    ->live(),
                                                FileUpload::make('center.asset')
                                                    ->label('Image / SVG')
                                                    ->disk('public')
                                                    ->directory('games/matching')
                                                    ->visibility('public')
                                                    ->acceptedFileTypes([
                                                        'image/png',
                                                        'image/jpeg',
                                                        'image/webp',
                                                        'image/svg+xml',
                                                    ])
                                                    ->visible(fn (Get $get): bool => $get('center.type') === 'image')
                                                    ->required(fn (Get $get): bool => $get('center.type') === 'image'),
                                                ColorPicker::make('center.color')
                                                    ->label('Color')
                                                    ->visible(fn (Get $get): bool => $get('center.type') === 'color')
                                                    ->required(fn (Get $get): bool => $get('center.type') === 'color'),
                                            ])
                                            ->columns(2)
                                            ->columnSpanFull(),
                                        Repeater::make('choices')
                                            ->label('Right-side choices')
                                            ->schema([
                                                TextInput::make('key')
                                                    ->label('Key')
                                                    ->required()
                                                    ->maxLength(64)
                                                    ->distinct()
                                                    ->live(onBlur: true),
                                                TextInput::make('label')
                                                    ->label('Label')
                                                    ->required()
                                                    ->maxLength(255)
                                                    ->live(onBlur: true),
                                                Select::make('type')
                                                    ->label('Type')
                                                    ->options([
                                                        'image' => 'Image',
                                                        'color' => 'Color',
                                                    ])
                                                    ->default('image')
                                                    ->required()
                                                    ->live(),
                                                FileUpload::make('asset')
                                                    ->label('Image / SVG')
                                                    ->disk('public')
                                                    ->directory('games/matching')
                                                    ->visibility('public')
                                                    ->acceptedFileTypes([
                                                        'image/png',
                                                        'image/jpeg',
                                                        'image/webp',
                                                        'image/svg+xml',
                                                    ])
                                                    ->visible(fn (Get $get): bool => $get('type') === 'image')
                                                    ->required(fn (Get $get): bool => $get('type') === 'image'),
                                                ColorPicker::make('color')
                                                    ->label('Color')
                                                    ->visible(fn (Get $get): bool => $get('type') === 'color')
                                                    ->required(fn (Get $get): bool => $get('type') === 'color'),
                                            ])
                                            ->columns(2)
                                            ->minItems(2)
                                            ->addActionLabel('Add choice')
                                            ->reorderable()
                                            ->live()
                                            ->itemLabel(fn (array $state): ?string => $state['label'] ?? $state['key'] ?? null)
                                            ->columnSpanFull(),
                                        Select::make('correct_key')
                                            ->label('Correct choice')
                                            ->options(function (Get $get): array {
                                                $options = [];

                                                foreach ($get('choices') ?? [] as $choice) {
                                                    if (! is_array($choice)) {
                                                        continue;
                                                    }

                                                    $key = (string) ($choice['key'] ?? '');

                                                    if ($key === '') {
                                                        continue;
                                                    }

                                                    $options[$key] = (string) ($choice['label'] ?? $key);
                                                }

                                                return $options;
                                            })
                                            ->required()
                                            ->searchable(),
                                    ])
                                    ->minItems(fn (Get $get): int => $get('engine') === GameEngine::Matching->value ? 1 : 0)
                                    ->addActionLabel('Add round')
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(fn (array $state): ?string => $state['center']['label'] ?? 'Round')
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Tab::make('Target Skills')
                            ->schema([
                                Repeater::make('target_skills')
                                    ->schema([
                                        Select::make('skill_id')
                                            ->label('Skill')
                                            ->options(fn (): array => Skill::query()
                                                ->where('is_active', true)
                                                ->orderBy('name')
                                                ->pluck('name', 'id')
                                                ->all())
                                            ->searchable()
                                            ->preload()
                                            ->required()
                                            ->distinct(),
                                        TextInput::make('score_range')
                                            ->label('Score range')
                                            ->placeholder('e.g. 2-20')
                                            ->required()
                                            ->rule(new NumericRangeString),
                                    ])
                                    ->columns(2)
                                    ->addActionLabel('Add skill')
                                    ->reorderable()
                                    ->rules([new TargetSkillScores])
                                    ->itemLabel(fn (array $state): ?string => Skill::query()
                                        ->find($state['skill_id'] ?? null)?->name)
                                    ->columnSpanFull(),
                            ]),
                        Tab::make('Skill Awards')
                            ->schema([
                                Repeater::make('skill_awards')
                                    ->schema([
                                        Select::make('skill_id')
                                            ->label('Skill')
                                            ->options(fn (): array => Skill::query()
                                                ->where('is_active', true)
                                                ->orderBy('name')
                                                ->pluck('name', 'id')
                                                ->all())
                                            ->searchable()
                                            ->preload()
                                            ->required()
                                            ->distinct(),
                                        TextInput::make('award')
                                            ->label('Award')
                                            ->numeric()
                                            ->minValue(0)
                                            ->required(),
                                    ])
                                    ->columns(2)
                                    ->addActionLabel('Add skill award')
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => Skill::query()
                                        ->find($state['skill_id'] ?? null)?->name)
                                    ->columnSpanFull(),
                            ]),
                        Tab::make('Regressions')
                            ->schema([
                                TextInput::make('hint_penalty_threshold')
                                    ->label('Hint penalty threshold')
                                    ->numeric()
                                    ->minValue(1)
                                    ->placeholder('e.g. 2')
                                    ->live()
                                    ->helperText('Every N hints adds +1 to multiplier. Leave empty to disable hint penalties.')
                                    ->nullable(),
                                TextInput::make('retry_penalty_threshold')
                                    ->label('Retry penalty threshold')
                                    ->numeric()
                                    ->minValue(1)
                                    ->placeholder('e.g. 3')
                                    ->live()
                                    ->helperText('Every N retries adds +1 to multiplier. Leave empty to disable retry penalties.')
                                    ->nullable(),
                                TextInput::make('score_regression')
                                    ->label('Score regression')
                                    ->numeric()
                                    ->minValue(0)
                                    ->default(0)
                                    ->required()
                                    ->live()
                                    ->placeholder('e.g. 1')
                                    ->helperText('Final score deduction per multiplier step. Use 0 to keep score unaffected.'),
                                Placeholder::make('regression_multiplier_preview')
                                    ->label('Live multiplier preview')
                                    ->content(function (Get $get): string {
                                        $hintCount = max(0, (int) ($get('preview_hint_count') ?? 0));
                                        $retryCount = max(0, (int) ($get('preview_retry_count') ?? 0));
                                        $hintThreshold = (int) ($get('hint_penalty_threshold') ?? 0);
                                        $retryThreshold = (int) ($get('retry_penalty_threshold') ?? 0);
                                        $scoreRegression = max(0, (int) ($get('score_regression') ?? 0));

                                        $hintMultiplier = $hintThreshold > 0 ? (int) floor($hintCount / $hintThreshold) : 0;
                                        $retryMultiplier = $retryThreshold > 0 ? (int) floor($retryCount / $retryThreshold) : 0;
                                        $totalMultiplier = $hintMultiplier + $retryMultiplier;
                                        $scoreDeduction = $totalMultiplier * $scoreRegression;
                                        $hintFormula = $hintThreshold > 0
                                            ? "floor({$hintCount}/{$hintThreshold}) = {$hintMultiplier}"
                                            : 'disabled = 0';
                                        $retryFormula = $retryThreshold > 0
                                            ? "floor({$retryCount}/{$retryThreshold}) = {$retryMultiplier}"
                                            : 'disabled = 0';

                                        return "Hints: {$hintFormula}; "
                                            ."Retries: {$retryFormula}; "
                                            ."Multiplier = {$totalMultiplier}; "
                                            ."Score deduction = {$totalMultiplier} x {$scoreRegression} = {$scoreDeduction}.";
                                    })
                                    ->columnSpanFull(),
                                Repeater::make('skill_regressions')
                                    ->label('Skill regressions')
                                    ->helperText('Each row deducts skill points by: multiplier x regression.')
                                    ->schema([
                                        Select::make('skill_id')
                                            ->label('Skill')
                                            ->options(fn (): array => Skill::query()
                                                ->where('is_active', true)
                                                ->orderBy('name')
                                                ->pluck('name', 'id')
                                                ->all())
                                            ->searchable()
                                            ->preload()
                                            ->required()
                                            ->distinct(),
                                        TextInput::make('regression')
                                            ->label('Skill points lost per multiplier')
                                            ->numeric()
                                            ->minValue(1)
                                            ->required(),
                                    ])
                                    ->columns(2)
                                    ->addActionLabel('Add skill regression')
                                    ->reorderable()
                                    ->itemLabel(fn (array $state): ?string => Skill::query()
                                        ->find($state['skill_id'] ?? null)?->name)
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Tab::make('Hints')
                            ->schema([
                                Repeater::make('hints')
                                    ->simple(
                                        TextInput::make('hint')
                                            ->label('Hint')
                                            ->required(),
                                    )
                                    ->addActionLabel('Add hint')
                                    ->reorderable()
                                    ->columnSpanFull(),
                            ]),
                        Tab::make('Sensory')
                            ->schema([
                                self::keyValueRepeater('sensory_characteristics', 'Add characteristic'),
                            ]),
                        Tab::make('Gameplay')
                            ->schema([
                                self::keyValueRepeater('gameplay', 'Add property'),
                            ]),
                        Tab::make('Learning Objectives')
                            ->schema([
                                Repeater::make('learning_objectives')
                                    ->simple(
                                        TextInput::make('objective')
                                            ->label('Objective')
                                            ->required(),
                                    )
                                    ->addActionLabel('Add objective')
                                    ->reorderable()
                                    ->columnSpanFull(),
                            ]),
                    ])
                    ->columnSpanFull(),
            ]);
    }

    private static function keyValueRepeater(string $name, string $addActionLabel): Repeater
    {
        return Repeater::make($name)
            ->schema([
                TextInput::make('key')
                    ->label('Key')
                    ->required(),
                TextInput::make('value')
                    ->label('Value'),
            ])
            ->columns(2)
            ->addActionLabel($addActionLabel)
            ->reorderable()
            ->itemLabel(fn (array $state): ?string => $state['key'] ?? null)
            ->columnSpanFull();
    }
}
