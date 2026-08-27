<?php

namespace App\Filament\Resources\Games\Schemas;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Models\Skill;
use App\Rules\NumericRangeString;
use App\Rules\TargetSkillScores;
use App\Support\VoiceLanguage;
use Closure;
use Filament\Forms\Components\Checkbox;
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
use Filament\Schemas\Components\Utilities\Set;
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
                                    ->live()
                                    ->afterStateUpdated(function (Set $set, ?string $state): void {
                                        $engine = GameEngine::tryFrom((string) $state);

                                        if ($engine === null || $engine->defaultAvailableOnWeb()) {
                                            return;
                                        }

                                        $set('available_on_web', false);
                                        $set('available_on_mobile', true);
                                    }),
                                Fieldset::make('Shown on')
                                    ->schema([
                                        Checkbox::make('available_on_web')
                                            ->label('Web')
                                            ->default(true)
                                            ->disabled(fn (Get $get): bool => $get('engine') === GameEngine::Speech->value)
                                            ->dehydrated()
                                            ->helperText(fn (Get $get): ?string => $get('engine') === GameEngine::Speech->value
                                                ? 'Speech games have no browser player.'
                                                : null)
                                            ->rules([
                                                fn (Get $get): Closure => function (string $attribute, mixed $value, Closure $fail) use ($get): void {
                                                    if (! $value && ! $get('available_on_mobile')) {
                                                        $fail('Select at least one platform.');
                                                    }
                                                },
                                            ]),
                                        Checkbox::make('available_on_mobile')
                                            ->label('Mobile')
                                            ->default(true),
                                    ]),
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
                                        self::voiceFileUpload('voice.en')
                                            ->label('Round voice (English)')
                                            ->helperText('Played when this round starts if the UI language is English.'),
                                        self::voiceFileUpload('voice.am')
                                            ->label('Round voice (Amharic)')
                                            ->helperText('Played when this round starts if the UI language is Amharic. Falls back to English if empty.'),
                                    ])
                                    ->minItems(fn (Get $get): int => $get('engine') === GameEngine::Matching->value ? 1 : 0)
                                    ->addActionLabel('Add round')
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(fn (array $state): ?string => $state['center']['label'] ?? 'Round')
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Tab::make('Emotions')
                            ->visible(fn (Get $get): bool => $get('engine') === GameEngine::Emotions->value)
                            ->schema([
                                TextInput::make('emotions_config.instruction')
                                    ->label('Instruction')
                                    ->required(fn (Get $get): bool => $get('engine') === GameEngine::Emotions->value)
                                    ->default('Tap the correct face')
                                    ->maxLength(255),
                                Select::make('emotions_config.skill')
                                    ->label('Skill')
                                    ->options(fn (): array => Skill::query()
                                        ->where('is_active', true)
                                        ->orderBy('name')
                                        ->pluck('name', 'slug')
                                        ->all())
                                    ->searchable()
                                    ->preload()
                                    ->default('social')
                                    ->required(fn (Get $get): bool => $get('engine') === GameEngine::Emotions->value),
                                Repeater::make('emotions_config.rounds')
                                    ->label('Rounds')
                                    ->schema([
                                        TextInput::make('instruction')
                                            ->label('Round instruction')
                                            ->required()
                                            ->maxLength(255)
                                            ->helperText('Shown on screen and used as TTS fallback for this round.')
                                            ->columnSpanFull(),
                                        Repeater::make('choices')
                                            ->label('Face choices')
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
                                                Select::make('media_type')
                                                    ->label('Media type')
                                                    ->options([
                                                        'image' => 'Image',
                                                        'video' => 'Video',
                                                    ])
                                                    ->default('image')
                                                    ->required()
                                                    ->native(false),
                                                FileUpload::make('asset')
                                                    ->label('Face media')
                                                    ->disk('public')
                                                    ->directory('games/emotions')
                                                    ->visibility('public')
                                                    ->acceptedFileTypes([
                                                        'image/png',
                                                        'image/jpeg',
                                                        'image/webp',
                                                        'image/svg+xml',
                                                        'video/mp4',
                                                        'video/webm',
                                                        'video/quicktime',
                                                    ])
                                                    ->fetchFileInformation(false)
                                                    ->required()
                                                    ->helperText('Upload a face image (PNG, JPEG, WebP, SVG) or short muted video (MP4, WebM, MOV).')
                                                    ->columnSpanFull(),
                                            ])
                                            ->columns(2)
                                            ->minItems(2)
                                            ->addActionLabel('Add face')
                                            ->reorderable()
                                            ->live()
                                            ->itemLabel(fn (array $state): ?string => $state['label'] ?? $state['key'] ?? null)
                                            ->columnSpanFull(),
                                        Select::make('correct_key')
                                            ->label('Correct face')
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
                                        self::voiceFileUpload('voice.en')
                                            ->label('Round instruction voice (English)')
                                            ->helperText('Optional. Recorded instruction played when this round starts (English).'),
                                        self::voiceFileUpload('voice.am')
                                            ->label('Round instruction voice (Amharic)')
                                            ->helperText('Optional. Recorded instruction for Amharic. Falls back to English if empty.'),
                                    ])
                                    ->minItems(fn (Get $get): int => $get('engine') === GameEngine::Emotions->value ? 1 : 0)
                                    ->addActionLabel('Add round')
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(function (array $state): ?string {
                                        $instruction = trim((string) ($state['instruction'] ?? ''));

                                        if ($instruction !== '') {
                                            return $instruction;
                                        }

                                        $correctKey = (string) ($state['correct_key'] ?? '');

                                        if ($correctKey === '') {
                                            return 'Round';
                                        }

                                        foreach ($state['choices'] ?? [] as $choice) {
                                            if (! is_array($choice)) {
                                                continue;
                                            }

                                            if ((string) ($choice['key'] ?? '') === $correctKey) {
                                                return (string) ($choice['label'] ?? $correctKey);
                                            }
                                        }

                                        return $correctKey;
                                    })
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Tab::make('Story')
                            ->visible(fn (Get $get): bool => $get('engine') === GameEngine::Story->value)
                            ->schema([
                                Repeater::make('story_config.pages')
                                    ->label('Pages')
                                    ->schema([
                                        FileUpload::make('illustration')
                                            ->label('Illustration')
                                            ->image()
                                            ->disk('public')
                                            ->directory('games/story')
                                            ->visibility('public')
                                            ->acceptedFileTypes([
                                                'image/png',
                                                'image/jpeg',
                                                'image/webp',
                                            ])
                                            ->required()
                                            ->columnSpanFull(),
                                        Textarea::make('text.en')
                                            ->label('Story text (English)')
                                            ->rows(4)
                                            ->required()
                                            ->columnSpanFull(),
                                        Textarea::make('text.am')
                                            ->label('Story text (Amharic)')
                                            ->rows(4)
                                            ->helperText('Shown when the UI language is Amharic. Falls back to English if empty.')
                                            ->columnSpanFull(),
                                        self::voiceFileUpload('voice.en')
                                            ->label('Narration (English)')
                                            ->helperText('Played when this page opens if the UI language is English.'),
                                        self::voiceFileUpload('voice.am')
                                            ->label('Narration (Amharic)')
                                            ->helperText('Played when this page opens if the UI language is Amharic. Falls back to English if empty.'),
                                    ])
                                    ->minItems(fn (Get $get): int => $get('engine') === GameEngine::Story->value ? 1 : 0)
                                    ->addActionLabel('Add page')
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(function (array $state): ?string {
                                        $text = is_array($state['text'] ?? null) ? $state['text'] : [];
                                        $en = trim((string) ($text['en'] ?? ''));

                                        if ($en === '') {
                                            return 'Page';
                                        }

                                        return str($en)->limit(48)->toString();
                                    })
                                    ->columnSpanFull(),
                            ]),
                        Tab::make('Speech')
                            ->visible(fn (Get $get): bool => $get('engine') === GameEngine::Speech->value)
                            ->schema([
                                Placeholder::make('speech_mobile_only')
                                    ->label('Mobile app only')
                                    ->content('Speech games have no browser player. They stay on mobile even if other engines can be shown on web.')
                                    ->columnSpanFull(),
                                TextInput::make('speech_config.instruction')
                                    ->label('Instruction')
                                    ->required(fn (Get $get): bool => $get('engine') === GameEngine::Speech->value)
                                    ->default('Listen, then say the word')
                                    ->maxLength(255),
                                Select::make('speech_config.skill')
                                    ->label('Skill')
                                    ->options(fn (): array => Skill::query()
                                        ->where('is_active', true)
                                        ->orderBy('name')
                                        ->pluck('name', 'slug')
                                        ->all())
                                    ->searchable()
                                    ->preload()
                                    ->default('language')
                                    ->required(fn (Get $get): bool => $get('engine') === GameEngine::Speech->value),
                                Repeater::make('speech_config.rounds')
                                    ->label('Rounds')
                                    ->schema([
                                        TextInput::make('label')
                                            ->label('Word / label')
                                            ->required()
                                            ->maxLength(255)
                                            ->helperText('Shown on screen for the child.'),
                                        TextInput::make('intended_text')
                                            ->label('Intended text')
                                            ->required()
                                            ->maxLength(500)
                                            ->helperText('Exact phrase sent to voice verification.')
                                            ->columnSpanFull(),
                                        Select::make('language')
                                            ->label('Speech language')
                                            ->options(collect(VoiceLanguage::codes())->mapWithKeys(
                                                fn (string $code): array => [$code => strtoupper($code)],
                                            )->all())
                                            ->default(VoiceLanguage::DEFAULT)
                                            ->required()
                                            ->native(false),
                                        FileUpload::make('image')
                                            ->label('Image')
                                            ->image()
                                            ->disk('public')
                                            ->directory('games/speech')
                                            ->visibility('public')
                                            ->acceptedFileTypes([
                                                'image/png',
                                                'image/jpeg',
                                                'image/webp',
                                            ])
                                            ->helperText('Optional picture of the word.')
                                            ->columnSpanFull(),
                                        self::voiceFileUpload('voice.en')
                                            ->label('Prompt voice (English)')
                                            ->helperText('Played when this round starts if the UI language is English.'),
                                        self::voiceFileUpload('voice.am')
                                            ->label('Prompt voice (Amharic)')
                                            ->helperText('Played when this round starts if the UI language is Amharic. Falls back to English, then spoken text.'),
                                    ])
                                    ->minItems(fn (Get $get): int => $get('engine') === GameEngine::Speech->value ? 1 : 0)
                                    ->addActionLabel('Add round')
                                    ->reorderable()
                                    ->collapsible()
                                    ->itemLabel(function (array $state): ?string {
                                        $label = trim((string) ($state['label'] ?? ''));

                                        if ($label !== '') {
                                            return $label;
                                        }

                                        $intended = trim((string) ($state['intended_text'] ?? ''));

                                        return $intended !== '' ? $intended : 'Round';
                                    })
                                    ->columnSpanFull(),
                            ])
                            ->columns(2),
                        Tab::make('Shading')
                            ->visible(fn (Get $get): bool => $get('engine') === GameEngine::Shading->value)
                            ->schema([
                                Placeholder::make('shading_builder_handoff')
                                    ->label('No-code shading builder')
                                    ->content('Save this game to open the dedicated artwork, region, rules, preview, and publishing workspace.')
                                    ->columnSpanFull(),
                            ]),
                        Tab::make('Tracing')
                            ->visible(fn (Get $get): bool => $get('engine') === GameEngine::Tracing->value)
                            ->schema([
                                Placeholder::make('tracing_builder_handoff')
                                    ->label('No-code tracing builder')
                                    ->content('Save this game to open the dedicated word-image, stroke, waypoint, preview, and publishing workspace.')
                                    ->columnSpanFull(),
                            ]),
                        Tab::make('Voice')
                            ->schema([
                                self::voiceFileUpload('voice_config.instruction.en')
                                    ->label('Instruction (English)')
                                    ->helperText('Main instruction when UI language is English and no prompt clip matches.'),
                                self::voiceFileUpload('voice_config.instruction.am')
                                    ->label('Instruction (Amharic)')
                                    ->helperText('Main instruction when UI language is Amharic. Falls back to English if empty.'),
                                self::voiceFileUpload('voice_config.success.en')
                                    ->label('Success (English)')
                                    ->helperText('Celebration overlay when UI language is English.'),
                                self::voiceFileUpload('voice_config.success.am')
                                    ->label('Success (Amharic)')
                                    ->helperText('Celebration overlay when UI language is Amharic. Falls back to English if empty.'),
                                Repeater::make('voice_config.prompts')
                                    ->label('Letter / prompt clips')
                                    ->helperText(fn (Get $get): string => match ((string) $get('routePath')) {
                                        'trace-english' => 'Pick each letter and upload its pronunciation audio.',
                                        'trace-amharic' => 'Pick each fidel and upload its pronunciation audio.',
                                        default => 'Pick a prompt key for this game and upload one audio clip.',
                                    })
                                    ->schema([
                                        Select::make('key')
                                            ->label('Letter / key')
                                            ->options(fn (Get $get): array => self::promptKeyOptions((string) $get('routePath')))
                                            ->required()
                                            ->distinct()
                                            ->searchable()
                                            ->native(false)
                                            ->helperText('Keys come from the letters/rounds used by this game.'),
                                        TextInput::make('label')
                                            ->label('Label')
                                            ->maxLength(255)
                                            ->helperText('Admin helper, e.g. “Letter A” or “ሀ”.'),
                                        self::voiceFileUpload('file')
                                            ->label('Audio')
                                            ->helperText('Single pronunciation clip for this letter/prompt.')
                                            ->required()
                                            ->columnSpanFull(),
                                    ])
                                    ->columns(2)
                                    ->addActionLabel('Add letter / prompt clip')
                                    ->reorderable()
                                    ->collapsible()
                                    ->defaultItems(0)
                                    ->itemLabel(fn (array $state): ?string => $state['label'] ?? $state['key'] ?? null)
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

    /**
     * @return array<string, string>
     */
    private static function promptKeyOptions(string $routePath): array
    {
        return match ($routePath) {
            'trace-english' => [
                'A' => 'A',
                'B' => 'B',
                'C' => 'C',
                'D' => 'D',
            ],
            'trace-amharic' => [
                'ha' => 'ሀ (ha)',
                'la' => 'ለ (la)',
                'ta' => 'ጠ (ta)',
                'ba' => 'በ (ba)',
            ],
            'emotions' => [
                'happy' => 'Happy',
                'sad' => 'Sad',
                'angry' => 'Angry',
            ],
            default => [
                'A' => 'A',
                'B' => 'B',
                'C' => 'C',
                'D' => 'D',
                'ha' => 'ሀ (ha)',
                'la' => 'ለ (la)',
                'ta' => 'ጠ (ta)',
                'ba' => 'በ (ba)',
            ],
        };
    }

    private static function voiceFileUpload(string $name): FileUpload
    {
        return FileUpload::make($name)
            ->disk('public')
            ->directory('games/voice')
            ->visibility('public')
            // Browsers/OS often report WAV/M4A with legacy aliases, not just audio/wav.
            ->acceptedFileTypes([
                'audio/mpeg',
                'audio/mp3',
                'audio/wav',
                'audio/x-wav',
                'audio/wave',
                'audio/ogg',
                'audio/mp4',
                'audio/x-m4a',
                'audio/aac',
                'audio/webm',
            ])
            ->mimeTypeMap([
                'wav' => 'audio/x-wav',
                'wave' => 'audio/wave',
                'mp3' => 'audio/mpeg',
                'm4a' => 'audio/mp4',
                'aac' => 'audio/aac',
                'ogg' => 'audio/ogg',
                'webm' => 'audio/webm',
            ])
            ->maxSize(10240);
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
