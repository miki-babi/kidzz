<?php

return [
    'disk' => env('VOICE_DISK', 'local'),
    'directory' => 'voice-verify',
    'max_upload_kilobytes' => (int) env('VOICE_MAX_UPLOAD_KILOBYTES', 10240),
    'allowed_extensions' => ['mp3', 'wav', 'm4a', 'aac', 'ogg', 'webm'],
    'match_threshold' => (int) env('VOICE_MATCH_THRESHOLD', 80),
    'rate_limit_per_minute' => (int) env('VOICE_RATE_LIMIT_PER_MINUTE', 20),
];
