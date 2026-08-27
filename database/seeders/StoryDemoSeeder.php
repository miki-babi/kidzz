<?php

namespace Database\Seeders;

use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Models\Game;
use App\Models\Skill;
use Database\Seeders\Support\SeedStoryDemoAssets;
use Illuminate\Database\Seeder;

class StoryDemoSeeder extends Seeder
{
    public function run(): void
    {
        $assets = (new SeedStoryDemoAssets)->handle();
        $language = Skill::query()->where('slug', 'language')->first();
        $attention = Skill::query()->where('slug', 'attention')->first();

        Game::query()->updateOrCreate(
            ['routePath' => 'bathroom-story'],
            [
                'name' => 'Bathroom Story',
                'description' => 'A short read-aloud story about using the bathroom.',
                'category' => 'Daily Routine',
                'engine' => GameEngine::Story,
                'available_on_web' => false,
                'available_on_mobile' => true,
                'imagePath' => $assets['thumbnail'],
                'status' => GameStatus::Active,
                'level' => GameLevel::One,
                'min_age' => 3,
                'max_age' => 7,
                'story_config' => $assets['config'],
                'target_skills' => $this->skillItems($language, $attention, 'score_range', '5-25', '5-20'),
                'skill_awards' => $this->skillItems($language, $attention, 'award', 6, 2),
                'skill_regressions' => $this->skillItems($language, $attention, 'regression', 1, 1),
                'hints' => [
                    'Listen to the narration, then tap next to turn the page.',
                ],
                'learning_objectives' => [
                    'Daily Living Concepts',
                    'Listening Comprehension',
                ],
                'sensory_characteristics' => [
                    ['key' => 'sound_intensity', 'value' => 'medium'],
                    ['key' => 'visual_stimulation', 'value' => 'low'],
                ],
                'gameplay' => [
                    ['key' => 'average_session_duration_minutes', 'value' => '3'],
                    ['key' => 'number_of_rounds', 'value' => '3'],
                    ['key' => 'play_style', 'value' => 'read-aloud'],
                ],
            ],
        );
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function skillItems(
        ?Skill $first,
        ?Skill $second,
        string $valueKey,
        mixed $firstValue,
        mixed $secondValue,
    ): array {
        $items = [];

        if ($first !== null) {
            $items[] = ['skill_id' => $first->id, $valueKey => $firstValue];
        }

        if ($second !== null) {
            $items[] = ['skill_id' => $second->id, $valueKey => $secondValue];
        }

        return $items;
    }
}
