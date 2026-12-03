<?php

namespace Tests\Feature\Admin;

use App\Models\AppAudioSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AppAudioTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    public function test_admin_can_view_app_audio_page(): void
    {
        $this->actingAs($this->admin())
            ->get('/admin/app-audio')
            ->assertOk();
    }

    public function test_admin_can_save_background_music_and_clips(): void
    {
        $this->actingAs($this->admin())
            ->put('/admin/app-audio', [
                'background_music' => 'audio/bgm/loop.mp3',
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
                        'am' => 'audio/encouragement/try-again-am.mp3',
                    ],
                ],
            ])
            ->assertSessionHasNoErrors();

        $audio = AppAudioSetting::query()->first();

        $this->assertNotNull($audio);
        $this->assertSame('audio/bgm/loop.mp3', $audio->background_music);
        $this->assertSame('gobez', $audio->encouragement_correct[0]['key']);
        $this->assertSame('audio/encouragement/gobez-en.mp3', $audio->encouragement_correct[0]['en']);
        $this->assertSame('audio/encouragement/try-again-am.mp3', $audio->encouragement_wrong[0]['am']);
    }

    public function test_clip_keys_must_be_unique_within_a_list(): void
    {
        $this->actingAs($this->admin())
            ->put('/admin/app-audio', [
                'encouragement_correct' => [
                    ['key' => 'gobez', 'en' => 'audio/a.mp3', 'am' => 'audio/b.mp3'],
                    ['key' => 'gobez', 'en' => 'audio/c.mp3', 'am' => 'audio/d.mp3'],
                ],
                'encouragement_wrong' => [],
            ])
            ->assertSessionHasErrors(['encouragement_correct']);
    }

    public function test_update_is_idempotent_for_single_record(): void
    {
        $payload = [
            'background_music' => 'audio/bgm/loop.mp3',
            'encouragement_correct' => [],
            'encouragement_wrong' => [],
        ];

        $admin = $this->admin();
        $this->actingAs($admin)->put('/admin/app-audio', $payload);
        $this->actingAs($admin)->put('/admin/app-audio', $payload);

        $this->assertSame(1, AppAudioSetting::query()->count());
    }

    public function test_incomplete_clip_rows_are_rejected(): void
    {
        $this->actingAs($this->admin())
            ->put('/admin/app-audio', [
                'encouragement_correct' => [
                    ['key' => '', 'en' => null, 'am' => null],
                ],
                'encouragement_wrong' => [],
            ])
            ->assertSessionHasErrors(['encouragement_correct.0.key']);
    }

    public function test_both_language_clips_are_required(): void
    {
        $this->actingAs($this->admin())
            ->put('/admin/app-audio', [
                'encouragement_correct' => [
                    ['key' => 'gobez', 'en' => 'audio/a.mp3', 'am' => null],
                ],
                'encouragement_wrong' => [],
            ])
            ->assertSessionHasErrors(['encouragement_correct.0.am']);
    }
}
