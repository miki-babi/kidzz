<?php

/**
 * ────────────────────────────────────────────────────────────────────
 * TEMPORARY PRODUCTION DEBUG — rename to index.php on production,
 * reproduce the error, read storage/logs/prod-debug.log, then REVERT.
 *
 * Keeps the site fully functional, but pre-registers error capture
 * BEFORE Laravel boots, so the root error survives even when Laravel's
 * own error handler crashes on the "headers already sent" problem.
 * Every request also writes checkpoints, so we can see exactly how far
 * execution gets: BOOTED → HANDLED → SENT → TERMINATED.
 * ────────────────────────────────────────────────────────────────────
 */

use Illuminate\Contracts\Http\Kernel as HttpKernelContract;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// ── Debug instrumentation ────────────────────────────────────────────
$debugLogFile = __DIR__.'/../storage/logs/prod-debug.log';

$debugWrite = static function (string $message) use ($debugLogFile): void {
    @file_put_contents(
        $debugLogFile,
        date('c').' [pid '.getmypid().'] '.$message."\n",
        FILE_APPEND,
    );
};

// Capture fatals and shutdown state before Laravel can interfere.
register_shutdown_function(static function () use ($debugWrite): void {
    $last = error_get_last();

    if ($last !== null) {
        $debugWrite(
            'SHUTDOWN-LAST-ERROR type='.$last['type'].
            ' message="'.$last['message'].'"'.
            ' in '.$last['file'].':'.$last['line'],
        );
    }

    $sentFile = '';
    $sentLine = 0;
    $headersSent = headers_sent($sentFile, $sentLine);

    $debugWrite(
        'SHUTDOWN headers_sent='.($headersSent ? "yes ($sentFile:$sentLine)" : 'no').
        ' ob_level='.ob_get_level().
        ' memory='.round(memory_get_peak_usage(true) / 1048576, 1).'MB',
    );
});

// Log warnings/notices raised before Laravel installs its own handler.
set_error_handler(static function ($severity, $message, $file, $line) use ($debugWrite): bool {
    $debugWrite('PHP-ERROR severity='.$severity.' "'.$message.'" in '.$file.':'.$line);

    return false; // let the normal handler run as well
});
// ── End instrumentation ──────────────────────────────────────────────

$debugWrite('REQUEST '.$_SERVER['REQUEST_METHOD'].' '.($_SERVER['REQUEST_URI'] ?? '/'));

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require __DIR__.'/../vendor/autoload.php';

$debugWrite('AUTOLOADED');

// Bootstrap Laravel...
/** @var Application $app */
$app = require_once __DIR__.'/../bootstrap/app.php';

$debugWrite('BOOTSTRAPPED');

// Handle the request with checkpoints (mirrors $app->handleRequest)...
$kernel = $app->make(HttpKernelContract::class);
$request = Request::capture();

$response = $kernel->handle($request);

$debugWrite('HANDLED status='.$response->getStatusCode());

$response->send();

$debugWrite('SENT');

try {
    $kernel->terminate($request, $response);

    $debugWrite('TERMINATED');
} catch (\Throwable $e) {
    $debugWrite(
        'TERMINATE-EXCEPTION '.get_class($e).': "'.$e->getMessage().'"'.
        ' in '.$e->getFile().':'.$e->getLine(),
    );
    $debugWrite('TRACE '.str_replace("\n", ' | ', $e->getTraceAsString()));

    // Swallow the exception so the already-sent page stays intact.
}
