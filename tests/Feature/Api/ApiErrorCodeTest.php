<?php

namespace Tests\Feature\Api;

use App\Contracts\SpeechToText;
use App\Enums\GameEngine;
use App\Enums\GameStatus;
use App\Exceptions\SpeechToTextFailedException;
use App\Models\Game;
use App\Models\ParentalControl;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Mockery\MockInterface;
use Tests\TestCase;

class ApiErrorCodeTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_requests_include_error_code(): void
    {
        $this->getJson('/api/games')
            ->assertUnauthorized()
            ->assertJsonPath('code', 'unauthenticated');
    }

    public function test_onboarding_required_includes_error_code(): void
    {
        Sanctum::actingAs(User::factory()->create(['onboarded' => false]));

        $this->getJson('/api/games')
            ->assertForbidden()
            ->assertJsonPath('code', 'onboarding_required');
    }

    public function test_play_blocked_includes_error_code(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-10 08:00:00', 'Africa/Addis_Ababa'));

        $user = User::factory()->create(['onboarded' => true]);
        ParentalControl::factory()->for($user)->create([
            'schedule_enabled' => true,
            'schedule_windows' => [
                ['start' => '16:00', 'end' => '19:00'],
            ],
            'timezone' => 'Africa/Addis_Ababa',
        ]);

        $game = Game::query()->create([
            'name' => 'Match Colors',
            'routePath' => 'match-colors',
            'engine' => GameEngine::Matching,
            'status' => GameStatus::Active,
            'category' => 'matching',
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games/'.$game->routePath)
            ->assertForbidden()
            ->assertJsonPath('code', 'play_blocked')
            ->assertJsonPath('play_access.allowed', false);
    }

    public function test_voice_unavailable_includes_error_code(): void
    {
        Storage::fake('local');
        Sanctum::actingAs(User::factory()->create(['onboarded' => true]));

        $game = Game::query()->create([
            'name' => 'Say Ball',
            'routePath' => 'say-ball',
            'engine' => GameEngine::Speech,
            'status' => GameStatus::Active,
            'category' => 'speech',
            'speech_config' => [
                'rounds' => [
                    [
                        'intended_text' => 'ball',
                        'language' => 'eng',
                    ],
                ],
            ],
        ]);

        $this->mock(SpeechToText::class, function (MockInterface $mock): void {
            $mock->shouldReceive('transcribe')
                ->once()
                ->andThrow(new SpeechToTextFailedException('Hasab down.'));
        });

        $this->post('/api/voice/verify', [
            'audio' => UploadedFile::fake()->create('clip.wav', 100, 'audio/wav'),
            'game_id' => $game->id,
            'round_index' => 0,
        ], ['Accept' => 'application/json'])
            ->assertStatus(502)
            ->assertJsonPath('code', 'voice_unavailable')
            ->assertJsonPath('message', 'Voice verification is temporarily unavailable.');
    }
}
