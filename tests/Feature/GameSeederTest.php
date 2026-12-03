<?php

namespace Tests\Feature;

use App\Models\Game;
use App\Models\Skill;
use Database\Seeders\GameSeeder;
use Database\Seeders\SkillSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GameSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_game_seeder_populates_all_fields_used_by_filament_resource(): void
    {
        $this->seed([
            SkillSeeder::class,
            GameSeeder::class,
        ]);

        $games = Game::query()->orderBy('routePath')->get();
        $skillIds = Skill::query()->pluck('id')->all();

        $this->assertSame(5, $games->count());
        $this->assertNull(Game::query()->where('routePath', 'cause-effect')->first());
        $this->assertSame(0, Game::query()->where('engine', 'react')->count());
        $this->assertNotEmpty($skillIds);

        foreach ($games as $game) {
            $this->assertNotNull($game->name);
            $this->assertNotNull($game->routePath);
            $this->assertNotNull($game->status);
            $this->assertNotNull($game->level);
            $this->assertNotNull($game->min_age);
            $this->assertNotNull($game->max_age);

            $this->assertIsArray($game->target_skills);
            $this->assertNotEmpty($game->target_skills);
            foreach ($game->target_skills as $targetSkill) {
                $this->assertArrayHasKey('skill_id', $targetSkill);
                $this->assertArrayHasKey('score_range', $targetSkill);
                $this->assertTrue(in_array($targetSkill['skill_id'], $skillIds, true));
                $this->assertMatchesRegularExpression('/^[0-3]-[0-3]$/', $targetSkill['score_range']);
            }

            $this->assertIsArray($game->skill_awards);
            $this->assertNotEmpty($game->skill_awards);
            foreach ($game->skill_awards as $skillAward) {
                $this->assertArrayHasKey('skill_id', $skillAward);
                $this->assertArrayHasKey('award', $skillAward);
                $this->assertTrue(in_array($skillAward['skill_id'], $skillIds, true));
                $this->assertSame(1, (int) $skillAward['award']);
            }

            $this->assertGreaterThan(0, (int) $game->hint_penalty_threshold);
            $this->assertGreaterThan(0, (int) $game->retry_penalty_threshold);
            $this->assertGreaterThanOrEqual(0, (int) $game->score_regression);

            $this->assertIsArray($game->skill_regressions);
            $this->assertNotEmpty($game->skill_regressions);
            foreach ($game->skill_regressions as $skillRegression) {
                $this->assertArrayHasKey('skill_id', $skillRegression);
                $this->assertArrayHasKey('regression', $skillRegression);
                $this->assertTrue(in_array($skillRegression['skill_id'], $skillIds, true));
                $this->assertSame(1, (int) $skillRegression['regression']);
            }

            $this->assertIsArray($game->hints);
            $this->assertNotEmpty($game->hints);
            foreach ($game->hints as $hint) {
                $this->assertIsString($hint);
                $this->assertNotSame('', trim($hint));
            }

            $this->assertIsArray($game->sensory_characteristics);
            $this->assertNotEmpty($game->sensory_characteristics);
            foreach ($game->sensory_characteristics as $item) {
                $this->assertArrayHasKey('key', $item);
                $this->assertArrayHasKey('value', $item);
            }

            $this->assertIsArray($game->gameplay);
            $this->assertNotEmpty($game->gameplay);
            foreach ($game->gameplay as $item) {
                $this->assertArrayHasKey('key', $item);
                $this->assertArrayHasKey('value', $item);
            }

            $this->assertIsArray($game->learning_objectives);
            $this->assertNotEmpty($game->learning_objectives);
            foreach ($game->learning_objectives as $objective) {
                $this->assertIsString($objective);
                $this->assertNotSame('', trim($objective));
            }
        }

        $speechGame = Game::query()->where('routePath', 'say-the-word')->first();

        $this->assertNotNull($speechGame);
        $this->assertSame('speech', $speechGame->engine?->value);
        $this->assertIsArray($speechGame->speech_config);
        $this->assertNotEmpty($speechGame->speech_config['rounds'] ?? []);
        $this->assertSame('ball', $speechGame->speech_config['rounds'][0]['intended_text']);
        $this->assertNull($speechGame->speech_config['rounds'][0]['voice']['en']);
        $this->assertNull($speechGame->speech_config['rounds'][0]['voice']['am']);
        $this->assertNull($speechGame->speech_config['rounds'][0]['image']);
        $this->assertFalse($speechGame->available_on_web);
        $this->assertTrue($speechGame->available_on_mobile);

        $emotionsGame = Game::query()->where('routePath', 'emotions')->first();

        $this->assertNotNull($emotionsGame);
        $this->assertSame('emotions', $emotionsGame->engine?->value);
        $this->assertIsArray($emotionsGame->emotions_config);
        $this->assertNotEmpty($emotionsGame->emotions_config['rounds'] ?? []);
        $this->assertSame('happy', $emotionsGame->emotions_config['rounds'][0]['correct_key']);
        $this->assertSame('Tap the happy face', $emotionsGame->emotions_config['rounds'][0]['instruction']);
    }

    public function test_game_seeder_can_run_twice_without_duplicate_version_errors(): void
    {
        $this->seed([
            SkillSeeder::class,
            GameSeeder::class,
        ]);

        $this->seed(GameSeeder::class);

        $this->assertSame(5, Game::query()->count());
    }
}
