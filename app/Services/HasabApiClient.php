<?php

namespace App\Services;

use Axumoss\HasabAi\ApiClient;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class HasabApiClient extends ApiClient
{
    /**
     * @param  array<string, mixed>  $fields
     * @return array<string, mixed>
     */
    public function postMultipart(string $endpoint, array $fields): array
    {
        $fields = $this->withUploadDefaults($endpoint, $fields);
        $url = $this->absoluteUrl($endpoint);
        $pending = $this->pendingRequest();
        $data = [];

        foreach ($fields as $name => $value) {
            if ($name === 'audio') {
                $pending = $pending->attach(
                    'audio',
                    $this->audioContents($value),
                    $this->audioFilename($value),
                );

                continue;
            }

            $data[$name] = is_array($value) ? json_encode($value) : $value;
        }

        try {
            $response = $pending->post($url, $data);
        } catch (Throwable $exception) {
            throw new RuntimeException(
                sprintf('Hasab request failed for %s.', $url),
                previous: $exception,
            );
        }

        return $this->decode($response, $url);
    }

    /**
     * @param  array<string, mixed>  $options
     * @return array<string, mixed>
     */
    public function request(string $method, string $endpoint, array $options = []): array
    {
        $url = $this->absoluteUrl($endpoint);

        try {
            $response = $this->pendingRequest()
                ->withQueryParameters($options['query'] ?? [])
                ->send(strtoupper($method), $url, $this->httpOptions($options));
        } catch (Throwable $exception) {
            throw new RuntimeException(
                sprintf('Hasab request failed for %s.', $url),
                previous: $exception,
            );
        }

        return $this->decode($response, $url);
    }

    private function pendingRequest(): PendingRequest
    {
        $retryTimes = max(1, (int) config('hasabai.retry_times', 3));
        $retrySleepMs = max(0, (int) config('hasabai.retry_sleep_ms', 250));

        return Http::withToken((string) config('hasabai.token'))
            ->timeout(max(1, (int) config('hasabai.timeout', 20)))
            ->acceptJson()
            ->retry(
                $retryTimes,
                $retrySleepMs,
                function (Throwable $exception, PendingRequest $request): bool {
                    if ($exception instanceof ConnectionException) {
                        return true;
                    }

                    if ($exception instanceof RequestException) {
                        return $exception->response->serverError();
                    }

                    return false;
                },
                throw: false,
            );
    }

    private function absoluteUrl(string $endpoint): string
    {
        return rtrim((string) config('hasabai.base_url'), '/').'/'.ltrim($endpoint, '/');
    }

    /**
     * @param  array<string, mixed>  $fields
     * @return array<string, mixed>
     */
    private function withUploadDefaults(string $endpoint, array $fields): array
    {
        if (! str_ends_with(trim($endpoint, '/'), 'upload-audio')) {
            return $fields;
        }

        return array_merge([
            'transcribe' => 'true',
            'translate' => 'false',
            'summarize' => 'false',
            'timestamps' => 'false',
        ], $fields);
    }

    /**
     * @return resource|string
     */
    private function audioContents(mixed $audio): mixed
    {
        if (is_resource($audio)) {
            return $audio;
        }

        if (is_string($audio) && is_file($audio)) {
            $stream = fopen($audio, 'r');

            if ($stream === false) {
                throw new RuntimeException('Unable to read the audio file.');
            }

            return $stream;
        }

        if (is_string($audio)) {
            return $audio;
        }

        throw new RuntimeException('Hasab audio payload is invalid.');
    }

    private function audioFilename(mixed $audio): string
    {
        if (is_string($audio) && $audio !== '') {
            return basename($audio);
        }

        return 'audio.wav';
    }

    /**
     * @param  array<string, mixed>  $options
     * @return array<string, mixed>
     */
    private function httpOptions(array $options): array
    {
        $http = [];

        if (isset($options['json'])) {
            $http['json'] = $options['json'];
        }

        return $http;
    }

    /**
     * @return array<string, mixed>
     */
    private function decode(Response $response, string $url): array
    {
        if ($response->failed()) {
            Log::error('voice.hasab http failed', [
                'url' => $url,
                'status' => $response->status(),
                'body_snapshot' => Str::limit($response->body(), 500),
            ]);

            throw new RuntimeException(sprintf(
                'Hasab request failed (%d) for %s.',
                $response->status(),
                $url,
            ));
        }

        $decoded = $response->json();

        if (is_array($decoded)) {
            /** @var array<string, mixed> $decoded */
            return $decoded;
        }

        $body = $response->body();

        return $body !== '' ? ['_content' => $body] : [];
    }
}
