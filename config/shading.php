<?php

return [
    'disk' => env('SHADING_DISK', 'public'),
    'max_upload_kilobytes' => 10240,
    'min_dimension' => 500,
    'max_original_dimension' => 4096,
    'max_gameplay_dimension' => 2048,
    'max_regions' => 64,
    'max_commands_per_region' => 500,
    'stale_attempt_hours' => 6,
    'rate_limit_uploads_per_minute' => 10,
    'rate_limit_gameplay_per_minute' => 60,
];
