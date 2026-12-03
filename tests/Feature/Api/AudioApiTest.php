<?php

namespace Tests\Feature\Api;

use App\Models\AppAudioSetting;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AudioApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_fetch_audio_catalog(): void
    {
        $this->getJson('/api/audio')->assertUnauthorized();
    }

    public function test_unboarded_user_cannot_fetch_audio_catalog(): void
    {
        $user = User::factory()->create(['onboarded' => false]);

        Sanctum::actingAs($user);

        $this->getJson('/api/audio')
            ->assertForbidden();
    }

    public function test_onboarded_user_receives_audio_catalog_payload(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
        ]);

        AppAudioSetting::query()->create([
            'background_music' => 'audio/bgm/theme.mp3',
            'encouragement_correct' => [
                [
                    'key' => 'gobez',
                    'en' => 'audio/encouragement/gobez-en.mp3',
                    'am' => 'audio/encouragement/gobez-am.mp3',
                ],
            ],
            'encouragement_wrong' => [
                [
                    'key' => 'try_again',
                    'en' => 'audio/encouragement/try-again-en.mp3',
                    'am' => null,
                ],
            ],
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/audio')
            ->assertOk()
            ->assertJsonPath('background_music.url', Storage::disk('public')->url('audio/bgm/theme.mp3'))
            ->assertJsonPath('encouragement.correct.0.key', 'gobez')
            ->assertJsonPath('encouragement.correct.0.en', Storage::disk('public')->url('audio/encouragement/gobez-en.mp3'))
            ->assertJsonPath('encouragement.correct.0.am', Storage::disk('public')->url('audio/encouragement/gobez-am.mp3'))
            ->assertJsonPath('encouragement.wrong.0.key', 'try_again')
            ->assertJsonPath('encouragement.wrong.0.en', Storage::disk('public')->url('audio/encouragement/try-again-en.mp3'))
            ->assertJsonPath('encouragement.wrong.0.am', null);

        $this->getJson('/api/v1/audio')
            ->assertOk()
            ->assertJsonPath('encouragement.correct.0.key', 'gobez');
    }

    public function test_games_catalog_embeds_audio_and_profile_fields(): void
    {
        Storage::fake('public');

        $user = User::factory()->create(['onboarded' => true]);
        UserProfile::query()->create([
            'user_id' => $user->id,
            'child_name' => 'Alex',
            'age' => 7,
            'gender' => 'male',
            'sensory_sensitivity' => 'high',
        ]);

        AppAudioSetting::query()->create([
            'background_music' => 'audio/bgm/theme.mp3',
            'encouragement_correct' => [],
            'encouragement_wrong' => [],
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/games')
            ->assertOk()
            ->assertJsonPath('audio.background_music.url', Storage::disk('public')->url('audio/bgm/theme.mp3'))
            ->assertJsonPath('age', 7)
            ->assertJsonPath('gender', 'male')
            ->assertJsonPath('sensory_sensitivity', 'high');
    }
}
