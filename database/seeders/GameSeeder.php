<?php

namespace Database\Seeders;

use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\Skill;
use Illuminate\Database\Seeder;

class GameSeeder extends Seeder
{
    public function run(): void
    {
        $games = [
            [
                'name' => 'Tap The Star',
                'description' => 'Tap the star as many times as you can!',
                'category' => 'Sensory Space',
                'routePath' => 'tap-star',
                'imagePath' => 'https://images.unsplash.com/photo-1617174620573-030919b52a55?w=600',
                'metadata' => $this->gameMetadata(
                    level: 1,
                    minAge: 3,
                    maxAge: 8,
                    targetSkills: [
                        'attention' => '5-20',
                        'matching' => '0-15',
                    ],
                    skillAwards: [
                        'attention' => 6,
                        'matching' => 3,
                    ],
                    skillRegressions: [
                        'attention' => 1,
                    ],
                    hints: [
                        'Tap only the star, not the background shapes.',
                        'Slow down and focus on one target at a time.',
                    ],
                    learningObjectives: [
                        'Sustained Attention',
                        'Visual Tracking',
                    ],
                    sensory: [
                        'sound_intensity' => 'medium',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '3',
                        'number_of_rounds' => '10',
                        'play_style' => 'fast',
                    ],
                ),
            ],
            [
                'name' => 'Match Colors',
                'description' => 'Match the colors together!',
                'category' => 'Sensory Space',
                'routePath' => 'match-colors',
                'engine' => 'matching',
                'imagePath' => 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600',
                'matching_config' => [
                    'instruction' => 'Drag the matching color',
                    'skill' => 'matching',
                    'rounds' => $this->matchColorRounds(),
                ],
                'metadata' => $this->gameMetadata(
                    level: 1,
                    minAge: 3,
                    maxAge: 8,
                    targetSkills: [
                        'matching' => '5-25',
                        'attention' => '5-20',
                    ],
                    skillAwards: [
                        'matching' => 6,
                        'attention' => 2,
                    ],
                    skillRegressions: [
                        'matching' => 1,
                    ],
                    hints: [
                        'Match by color first, then double-check.',
                        'Look for groups of the same color.',
                    ],
                    learningObjectives: [
                        'Color Identification',
                        'Visual Matching',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '4',
                        'number_of_rounds' => '8',
                        'play_style' => 'structured',
                    ],
                ),
            ],
            [
                'name' => 'Fruit Basket',
                'description' => 'Sort fruits and veggies into the right baskets.',
                'category' => 'Communication Skill',
                'routePath' => 'sorting',
                'imagePath' => 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600',
                'metadata' => $this->gameMetadata(
                    level: 1,
                    minAge: 4,
                    maxAge: 9,
                    targetSkills: [
                        'sorting' => '10-30',
                        'language' => '5-20',
                    ],
                    skillAwards: [
                        'sorting' => 7,
                        'language' => 3,
                    ],
                    skillRegressions: [
                        'sorting' => 2,
                    ],
                    hints: [
                        'Say the item name before dragging it.',
                        'Use color and shape to decide the basket.',
                    ],
                    learningObjectives: [
                        'Categorization',
                        'Vocabulary Building',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'low',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '10',
                        'play_style' => 'guided',
                    ],
                ),
            ],
            [
                'name' => 'Continue Pattern',
                'description' => 'What comes next in the pattern?',
                'category' => 'Communication Skill',
                'routePath' => 'patterns',
                'imagePath' => 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=600',
                'metadata' => $this->gameMetadata(
                    level: 2,
                    minAge: 5,
                    maxAge: 10,
                    targetSkills: [
                        'patterns' => '15-35',
                        'sequencing' => '10-30',
                    ],
                    skillAwards: [
                        'patterns' => 8,
                        'sequencing' => 4,
                    ],
                    skillRegressions: [
                        'patterns' => 2,
                        'sequencing' => 1,
                    ],
                    hints: [
                        'Look at the last two items to guess what repeats.',
                        'Try saying the pattern out loud.',
                    ],
                    learningObjectives: [
                        'Pattern Recognition',
                        'Predictive Reasoning',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '6',
                        'number_of_rounds' => '10',
                        'play_style' => 'progressive',
                    ],
                ),
            ],
            [
                'name' => 'Flip Cards',
                'description' => 'Find the matching pairs by flipping cards.',
                'category' => 'Communication Skill',
                'routePath' => 'memory',
                'imagePath' => 'https://images.unsplash.com/photo-1599305090598-fe179d501227?w=600',
                'metadata' => $this->gameMetadata(
                    level: 2,
                    minAge: 5,
                    maxAge: 10,
                    targetSkills: [
                        'memory' => '15-40',
                        'attention' => '10-25',
                    ],
                    skillAwards: [
                        'memory' => 8,
                        'attention' => 3,
                    ],
                    skillRegressions: [
                        'memory' => 2,
                    ],
                    hints: [
                        'Remember where each card appeared.',
                        'Flip corners first to reduce confusion.',
                    ],
                    learningObjectives: [
                        'Working Memory',
                        'Focused Attention',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '12',
                        'play_style' => 'turn-based',
                    ],
                ),
            ],
            [
                'name' => 'Brush Teeth Order',
                'description' => 'Put the brushing steps in the right order.',
                'category' => 'Daily Routine',
                'routePath' => 'sequencing',
                'imagePath' => 'https://images.unsplash.com/photo-1627918451163-f2bd34346e91?w=600',
                'metadata' => $this->gameMetadata(
                    level: 2,
                    minAge: 4,
                    maxAge: 10,
                    targetSkills: [
                        'sequencing' => '15-40',
                        'hygiene' => '10-30',
                    ],
                    skillAwards: [
                        'sequencing' => 6,
                        'hygiene' => 7,
                    ],
                    skillRegressions: [
                        'sequencing' => 2,
                        'hygiene' => 1,
                    ],
                    hints: [
                        'Think: paste first, rinse last.',
                        'Arrange steps from start to finish.',
                    ],
                    learningObjectives: [
                        'Routine Sequencing',
                        'Self-care Awareness',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'low',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '4',
                        'number_of_rounds' => '6',
                        'play_style' => 'guided',
                    ],
                ),
            ],
            [
                'name' => 'Help The Plant',
                'description' => 'What does the plant need to grow?',
                'category' => 'Daily Routine',
                'routePath' => 'cause-effect',
                'imagePath' => 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600',
                'metadata' => $this->gameMetadata(
                    level: 2,
                    minAge: 5,
                    maxAge: 10,
                    targetSkills: [
                        'cause-effect' => '15-35',
                        'language' => '10-30',
                    ],
                    skillAwards: [
                        'cause-effect' => 8,
                        'language' => 3,
                    ],
                    skillRegressions: [
                        'cause-effect' => 2,
                    ],
                    hints: [
                        'Ask: what happens if the plant gets no water?',
                        'Match each need to the plant outcome.',
                    ],
                    learningObjectives: [
                        'Cause and Effect Reasoning',
                        'Daily Living Concepts',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'low',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '8',
                        'play_style' => 'scenario-based',
                    ],
                ),
            ],
            [
                'name' => 'Find The Feeling',
                'description' => 'Match facial expressions with emotions.',
                'category' => 'Daily Routine',
                'routePath' => 'emotions',
                'engine' => 'emotions',
                'imagePath' => 'https://images.unsplash.com/photo-1520206159579-53d3d29bb442?w=600',
                'emotions_config' => [
                    'instruction' => 'Tap the correct face',
                    'skill' => 'social',
                    'rounds' => $this->emotionRounds(),
                ],
                'metadata' => $this->gameMetadata(
                    level: 2,
                    minAge: 4,
                    maxAge: 10,
                    targetSkills: [
                        'attention' => '10-20',
                        'communication' => '20-30',
                        'social' => '40-60',
                        'language' => '20-30',
                    ],
                    skillAwards: [
                        'attention' => 3,
                        'matching' => 4,
                        'communication' => 8,
                        'language' => 2,
                        'social' => 8,
                        'social-interaction' => 5,
                    ],
                    skillRegressions: [
                        'social' => 2,
                        'communication' => 2,
                        'attention' => 1,
                    ],
                    hints: [
                        'Look at eyes and eyebrows first.',
                        'Think what the character might be feeling.',
                    ],
                    learningObjectives: [
                        'Emotion Recognition',
                        'Social Understanding',
                        'Communication Skills',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'low',
                        'animation_speed' => 'low',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '10',
                        'hint_available' => 'true',
                        'time_limit' => 'false',
                        'play_style' => 'relaxed',
                    ],
                ),
            ],
            [
                'name' => 'Wash Hands',
                'description' => 'Follow the steps to wash your hands.',
                'category' => 'Daily Routine',
                'routePath' => 'handwashing',
                'imagePath' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600',
                'metadata' => $this->gameMetadata(
                    level: 1,
                    minAge: 4,
                    maxAge: 9,
                    targetSkills: [
                        'hygiene' => '10-30',
                        'sequencing' => '10-25',
                    ],
                    skillAwards: [
                        'hygiene' => 8,
                        'sequencing' => 4,
                    ],
                    skillRegressions: [
                        'hygiene' => 1,
                    ],
                    hints: [
                        'Wet, soap, scrub, rinse, dry.',
                        'Follow steps in order without skipping.',
                    ],
                    learningObjectives: [
                        'Hygiene Routine',
                        'Step Following',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'low',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '4',
                        'number_of_rounds' => '6',
                        'play_style' => 'guided',
                    ],
                ),
            ],
            [
                'name' => 'Dress For Weather',
                'description' => 'Choose the right outfit for the weather.',
                'category' => 'Daily Routine',
                'routePath' => 'dressing',
                'imagePath' => 'https://images.unsplash.com/photo-1627918451163-f2bd34346e91?w=600',
                'metadata' => $this->gameMetadata(
                    level: 3,
                    minAge: 5,
                    maxAge: 11,
                    targetSkills: [
                        'dressing' => '20-50',
                        'cause-effect' => '15-35',
                    ],
                    skillAwards: [
                        'dressing' => 9,
                        'cause-effect' => 4,
                    ],
                    skillRegressions: [
                        'dressing' => 2,
                    ],
                    hints: [
                        'Check the weather icon before choosing clothes.',
                        'Think warm vs cold, dry vs rainy.',
                    ],
                    learningObjectives: [
                        'Weather-based Decision Making',
                        'Independent Dressing',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '8',
                        'play_style' => 'scenario-based',
                    ],
                ),
            ],
            [
                'name' => 'Trace Letters',
                'description' => 'Trace A, B, C, and D by following the green dots.',
                'category' => 'Communication Skill',
                'routePath' => 'trace-english',
                'imagePath' => 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600',
                'metadata' => $this->gameMetadata(
                    level: 1,
                    minAge: 3,
                    maxAge: 8,
                    targetSkills: [
                        'language' => '5-25',
                        'attention' => '5-20',
                    ],
                    skillAwards: [
                        'language' => 6,
                        'attention' => 3,
                    ],
                    skillRegressions: [
                        'language' => 1,
                    ],
                    hints: [
                        'Follow the green dots in order along each stroke.',
                        'Finish one stroke before starting the next.',
                    ],
                    learningObjectives: [
                        'Letter Formation',
                        'Fine Motor Control',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '4',
                        'play_style' => 'guided',
                    ],
                ),
            ],
            [
                'name' => 'Trace Fidel',
                'description' => 'Trace ሀ, ለ, ጠ, and በ by following the green dots.',
                'category' => 'Communication Skill',
                'routePath' => 'trace-amharic',
                'imagePath' => 'https://images.unsplash.com/photo-1456513086600-f7857adb3f63?w=600',
                'metadata' => $this->gameMetadata(
                    level: 1,
                    minAge: 3,
                    maxAge: 9,
                    targetSkills: [
                        'language' => '5-25',
                        'attention' => '5-20',
                    ],
                    skillAwards: [
                        'language' => 6,
                        'attention' => 3,
                    ],
                    skillRegressions: [
                        'language' => 1,
                    ],
                    hints: [
                        'Follow the green dots in order along each stroke.',
                        'Finish one stroke before starting the next.',
                    ],
                    learningObjectives: [
                        'Fidel Formation',
                        'Fine Motor Control',
                    ],
                    sensory: [
                        'sound_intensity' => 'low',
                        'visual_stimulation' => 'medium',
                    ],
                    gameplay: [
                        'average_session_duration_minutes' => '5',
                        'number_of_rounds' => '4',
                        'play_style' => 'guided',
                    ],
                ),
            ],
        ];

        foreach ($games as $game) {
            $metadata = $game['metadata'] ?? [];
            unset($game['metadata']);

            Game::query()->updateOrCreate(
                ['routePath' => $game['routePath']],
                [
                    ...$game,
                    'status' => GameStatus::Active,
                    ...$metadata,
                ],
            );
        }
    }

    /**
     * @return list<array{
     *     center: array{label: string, type: string, color: string},
     *     choices: list<array{key: string, label: string, type: string, color: string}>,
     *     correct_key: string
     * }>
     */
    private function matchColorRounds(): array
    {
        $colors = [
            ['key' => 'red', 'label' => 'Red', 'color' => '#ef4444'],
            ['key' => 'blue', 'label' => 'Blue', 'color' => '#3b82f6'],
            ['key' => 'green', 'label' => 'Green', 'color' => '#22c55e'],
            ['key' => 'yellow', 'label' => 'Yellow', 'color' => '#eab308'],
        ];

        $rounds = [];

        for ($index = 0; $index < 6; $index++) {
            $target = $colors[$index % count($colors)];
            $distractors = array_values(array_filter(
                $colors,
                fn (array $color): bool => $color['key'] !== $target['key'],
            ));
            $picked = array_slice($distractors, 0, 2);
            $choices = [$target, ...$picked];

            $rounds[] = [
                'center' => [
                    'label' => $target['label'],
                    'type' => 'color',
                    'color' => $target['color'],
                ],
                'choices' => array_map(
                    fn (array $color): array => [
                        'key' => $color['key'],
                        'label' => $color['label'],
                        'type' => 'color',
                        'color' => $color['color'],
                    ],
                    $choices,
                ),
                'correct_key' => $target['key'],
            ];
        }

        return $rounds;
    }

    /**
     * @return list<array{
     *     instruction: string,
     *     choices: list<array{key: string, label: string, asset: string}>,
     *     correct_key: string
     * }>
     */
    private function emotionRounds(): array
    {
        $faces = [
            [
                'key' => 'happy',
                'label' => 'Happy',
                'asset' => 'https://placehold.co/256x256/FACC15/3C3C3C/png?text=Happy',
            ],
            [
                'key' => 'sad',
                'label' => 'Sad',
                'asset' => 'https://placehold.co/256x256/60A5FA/FFFFFF/png?text=Sad',
            ],
            [
                'key' => 'angry',
                'label' => 'Angry',
                'asset' => 'https://placehold.co/256x256/EF4444/FFFFFF/png?text=Angry',
            ],
            [
                'key' => 'scared',
                'label' => 'Scared',
                'asset' => 'https://placehold.co/256x256/A78BFA/FFFFFF/png?text=Scared',
            ],
        ];

        $targets = [
            'happy' => 'Tap the happy face',
            'sad' => 'Tap the sad face',
            'angry' => 'Tap the angry face',
        ];
        $rounds = [];

        foreach ($targets as $targetKey => $instruction) {
            $rounds[] = [
                'instruction' => $instruction,
                'choices' => array_map(
                    fn (array $face): array => [
                        'key' => $face['key'],
                        'label' => $face['label'],
                        'asset' => $face['asset'],
                    ],
                    $faces,
                ),
                'correct_key' => $targetKey,
            ];
        }

        return $rounds;
    }

    /**
     * @param  array<string, string>  $targetSkills
     * @param  array<string, int>  $skillAwards
     * @param  array<string, int>  $skillRegressions
     * @param  list<string>  $hints
     * @param  list<string>  $learningObjectives
     * @param  array<string, string>  $sensory
     * @param  array<string, string>  $gameplay
     * @return array<string, mixed>
     */
    private function gameMetadata(
        int $level,
        int $minAge,
        int $maxAge,
        array $targetSkills,
        array $skillAwards,
        array $skillRegressions,
        array $hints,
        array $learningObjectives,
        array $sensory,
        array $gameplay,
        int $hintPenaltyThreshold = 2,
        int $retryPenaltyThreshold = 3,
        int $scoreRegression = 1,
    ): array {
        return [
            'level' => $level,
            'min_age' => $minAge,
            'max_age' => $maxAge,
            'target_skills' => $this->targetSkills($targetSkills),
            'skill_awards' => $this->skillAwards($skillAwards),
            'hint_penalty_threshold' => $hintPenaltyThreshold,
            'retry_penalty_threshold' => $retryPenaltyThreshold,
            'score_regression' => $scoreRegression,
            'skill_regressions' => $this->skillRegressions($skillRegressions),
            'hints' => $hints,
            'learning_objectives' => $learningObjectives,
            'sensory_characteristics' => $this->toKeyValueItems($sensory),
            'gameplay' => $this->toKeyValueItems($gameplay),
        ];
    }

    /**
     * @param  array<string, string>  $ranges
     * @return list<array{skill_id: int, score_range: string}>
     */
    private function targetSkills(array $ranges): array
    {
        $items = [];

        foreach ($ranges as $slug => $range) {
            $skillId = Skill::query()->where('slug', $slug)->value('id');

            if ($skillId === null) {
                continue;
            }

            $items[] = [
                'skill_id' => (int) $skillId,
                'score_range' => $range,
            ];
        }

        return $items;
    }

    /**
     * @param  array<string, int>  $awards
     * @return list<array{skill_id: int, award: int}>
     */
    private function skillAwards(array $awards): array
    {
        $items = [];

        foreach ($awards as $slug => $award) {
            $skillId = Skill::query()->where('slug', $slug)->value('id');

            if ($skillId === null) {
                continue;
            }

            $items[] = [
                'skill_id' => (int) $skillId,
                'award' => $award,
            ];
        }

        return $items;
    }

    /**
     * @param  array<string, int>  $regressions
     * @return list<array{skill_id: int, regression: int}>
     */
    private function skillRegressions(array $regressions): array
    {
        $items = [];

        foreach ($regressions as $slug => $regression) {
            $skillId = Skill::query()->where('slug', $slug)->value('id');

            if ($skillId === null) {
                continue;
            }

            $items[] = [
                'skill_id' => (int) $skillId,
                'regression' => max(1, $regression),
            ];
        }

        return $items;
    }

    /**
     * @param  array<string, string>  $items
     * @return list<array{key: string, value: string}>
     */
    private function toKeyValueItems(array $items): array
    {
        $result = [];

        foreach ($items as $key => $value) {
            $result[] = [
                'key' => $key,
                'value' => $value,
            ];
        }

        return $result;
    }
}
