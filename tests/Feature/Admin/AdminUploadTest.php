<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_upload_endpoint_stores_file_and_returns_path(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['is_admin' => true]);

        $response = $this->actingAs($admin)->post('/admin/uploads', [
            'type' => 'game-thumbnail',
            'file' => UploadedFile::fake()->image('thumb.png'),
        ]);

        $response->assertCreated();
        $path = $response->json('path');
        $this->assertStringStartsWith('games/thumbnails/', $path);
        Storage::disk('public')->assertExists($path);
    }

    public function test_voice_upload_accepts_mp3(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['is_admin' => true]);

        $response = $this->actingAs($admin)->post('/admin/uploads', [
            'type' => 'voice',
            'file' => UploadedFile::fake()->create('clip.mp3', 100, 'audio/mpeg'),
        ]);

        $response->assertCreated();
        $this->assertStringStartsWith('games/voice/', $response->json('path'));
    }

    public function test_upload_endpoint_rejects_wrong_mime_type(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->post('/admin/uploads', [
                'type' => 'voice',
                'file' => UploadedFile::fake()->image('not-audio.png'),
            ])
            ->assertSessionHasErrors(['file']);
    }

    public function test_upload_endpoint_rejects_unknown_type(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->post('/admin/uploads', [
                'type' => 'nonsense',
                'file' => UploadedFile::fake()->image('thumb.png'),
            ])
            ->assertSessionHasErrors(['type']);
    }
}
