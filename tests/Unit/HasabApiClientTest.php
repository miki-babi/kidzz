<?php

namespace Tests\Unit;

use App\Services\HasabApiClient;
use Axumoss\HasabAi\ApiClient;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Tests\TestCase;

class HasabApiClientTest extends TestCase
{
    public function test_it_is_bound_as_the_hasab_api_client(): void
    {
        $this->assertInstanceOf(HasabApiClient::class, app(ApiClient::class));
    }

    public function test_it_posts_uploads_to_the_versioned_hasab_path(): void
    {
        Http::fake([
            'https://api.hasab.ai/api/v1/upload-audio' => Http::response([
                'success' => true,
                'transcription' => 'ውሃ',
            ], 200),
        ]);

        $payload = $this->client()->postMultipart('upload-audio', [
            'audio' => $this->audioPath(),
            'language' => 'amh',
            'source_language' => 'amh',
        ]);

        $this->assertSame('ውሃ', $payload['transcription']);

        Http::assertSent(function (Request $request): bool {
            return $request->url() === 'https://api.hasab.ai/api/v1/upload-audio'
                && $request->hasHeader('Authorization', 'Bearer testing');
        });

        Http::assertNotSent(fn (Request $request): bool => $request->url() === 'https://api.hasab.ai/v1/upload-audio');
        Http::assertNotSent(fn (Request $request): bool => $request->url() === 'https://api.hasab.ai/upload-audio');
    }

    public function test_http_errors_throw_status_and_url_without_html(): void
    {
        Http::fake([
            '*' => Http::response('<html>Not Found</html>', 404),
        ]);

        try {
            $this->client()->postMultipart('upload-audio', [
                'audio' => $this->audioPath(),
                'language' => 'amh',
            ]);
            $this->fail('Expected RuntimeException was not thrown.');
        } catch (RuntimeException $exception) {
            $this->assertSame(
                'Hasab request failed (404) for https://api.hasab.ai/api/v1/upload-audio.',
                $exception->getMessage(),
            );
            $this->assertStringNotContainsString('<html>', $exception->getMessage());
        }

        Http::assertSentCount(1);
    }

    public function test_it_retries_server_errors_before_succeeding(): void
    {
        Http::fake([
            'https://api.hasab.ai/api/v1/upload-audio' => Http::sequence()
                ->push(['error' => 'temporary'], 503)
                ->push(['success' => true, 'transcription' => 'ውሃ'], 200),
        ]);

        $payload = $this->client()->postMultipart('upload-audio', [
            'audio' => $this->audioPath(),
            'language' => 'amh',
        ]);

        $this->assertSame('ውሃ', $payload['transcription']);
        Http::assertSentCount(2);
    }

    private function client(): HasabApiClient
    {
        config([
            'hasabai.base_url' => 'https://api.hasab.ai/api/v1',
            'hasabai.token' => 'testing',
            'hasabai.timeout' => 20,
            'hasabai.retry_times' => 3,
            'hasabai.retry_sleep_ms' => 0,
        ]);

        return new HasabApiClient;
    }

    private function audioPath(): string
    {
        $path = sys_get_temp_dir().DIRECTORY_SEPARATOR.'hasab-clip.wav';
        file_put_contents($path, 'RIFF');

        return $path;
    }
}
