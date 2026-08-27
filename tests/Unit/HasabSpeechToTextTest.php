<?php

namespace Tests\Unit;

use App\Exceptions\SpeechToTextFailedException;
use App\Services\HasabSpeechToText;
use Axumoss\HasabAi\Endpoints\Transcription;
use Illuminate\Log\Events\MessageLogged;
use Illuminate\Support\Facades\Event;
use Mockery;
use RuntimeException;
use Tests\TestCase;

class HasabSpeechToTextTest extends TestCase
{
    public function test_it_extracts_text_from_the_transcription_payload(): void
    {
        $transcription = Mockery::mock(Transcription::class);
        $transcription->shouldReceive('upload')
            ->once()
            ->with('/tmp/clip.wav', 'amh', 'amh')
            ->andReturn(['text' => '  ሰላም  ']);

        $service = new HasabSpeechToText($transcription);

        $this->assertSame('ሰላም', $service->transcribe('/tmp/clip.wav', 'amh'));
    }

    public function test_it_extracts_nested_transcription_text(): void
    {
        $transcription = Mockery::mock(Transcription::class);
        $transcription->shouldReceive('upload')
            ->once()
            ->andReturn(['data' => ['transcription' => 'hello']]);

        $service = new HasabSpeechToText($transcription);

        $this->assertSame('hello', $service->transcribe('/tmp/clip.wav', 'eng'));
    }

    public function test_it_extracts_hasab_upload_transcription(): void
    {
        $transcription = Mockery::mock(Transcription::class);
        $transcription->shouldReceive('upload')
            ->once()
            ->andReturn([
                'success' => true,
                'message' => 'Audio uploaded and processed successfully',
                'audio' => ['transcription' => 'ውሃ'],
                'transcription' => 'ውሃ',
            ]);

        $service = new HasabSpeechToText($transcription);

        $this->assertSame('ውሃ', $service->transcribe('/tmp/clip.wav', 'amh'));
    }

    public function test_it_wraps_sdk_failures(): void
    {
        $transcription = Mockery::mock(Transcription::class);
        $transcription->shouldReceive('upload')
            ->once()
            ->andThrow(new RuntimeException('Hasab unavailable'));

        $service = new HasabSpeechToText($transcription);

        $this->expectException(SpeechToTextFailedException::class);
        $this->expectExceptionMessage('Hasab unavailable');

        $service->transcribe('/tmp/clip.wav', 'amh');
    }

    public function test_it_fails_when_the_payload_has_no_text(): void
    {
        Event::fake([MessageLogged::class]);

        $transcription = Mockery::mock(Transcription::class);
        $transcription->shouldReceive('upload')
            ->once()
            ->andReturn(['status' => 'ok']);

        $service = new HasabSpeechToText($transcription);

        try {
            $service->transcribe('/tmp/clip.wav', 'amh');
            $this->fail('Expected SpeechToTextFailedException was not thrown.');
        } catch (SpeechToTextFailedException $exception) {
            $this->assertSame('Hasab transcription did not include text.', $exception->getMessage());
        }

        Event::assertDispatched(MessageLogged::class, function (MessageLogged $event): bool {
            return $event->level === 'error'
                && $event->message === 'voice.hasab payload missing text'
                && ($event->context['payload_keys'] ?? null) === ['status']
                && str_contains((string) ($event->context['payload_snapshot'] ?? ''), '"status":"ok"');
        });
    }
}
