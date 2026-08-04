<?php

return [
    'disk' => env('TRACING_DISK', 'public'),
    'max_upload_kilobytes' => 10240,
    'min_dimension' => 100,
    'max_original_dimension' => 4096,
    'max_gameplay_dimension' => 2048,
    'max_rounds' => 32,
    'max_strokes_per_round' => 24,
    'max_waypoints_per_stroke' => 64,
    'rate_limit_uploads_per_minute' => 20,
];
