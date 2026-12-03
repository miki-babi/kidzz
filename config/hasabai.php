<?php

return [
    'token' => env('HASABAI_TOKEN'),
    'base_url' => env('HASABAI_BASE_URL', 'https://api.hasab.ai/api/v1'),
    'timeout' => (int) env('HASABAI_TIMEOUT', 20),
    'retry_times' => (int) env('HASABAI_RETRY_TIMES', 3),
    'retry_sleep_ms' => (int) env('HASABAI_RETRY_SLEEP_MS', 250),
];
