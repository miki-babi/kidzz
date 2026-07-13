<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('parental_controls', function (Blueprint $table) {
            $table->json('schedule_windows')->nullable()->after('schedule_enabled');
        });

        DB::table('parental_controls')
            ->orderBy('id')
            ->each(function (object $row): void {
                $windows = [];

                if ($row->allowed_start_time !== null && $row->allowed_end_time !== null) {
                    $windows[] = [
                        'start' => substr((string) $row->allowed_start_time, 0, 5),
                        'end' => substr((string) $row->allowed_end_time, 0, 5),
                    ];
                }

                DB::table('parental_controls')
                    ->where('id', $row->id)
                    ->update([
                        'schedule_windows' => json_encode($windows),
                    ]);
            });

        Schema::table('parental_controls', function (Blueprint $table) {
            $table->dropColumn(['allowed_start_time', 'allowed_end_time']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('parental_controls', function (Blueprint $table) {
            $table->time('allowed_start_time')->nullable()->after('schedule_enabled');
            $table->time('allowed_end_time')->nullable()->after('allowed_start_time');
        });

        DB::table('parental_controls')
            ->orderBy('id')
            ->each(function (object $row): void {
                $windows = json_decode((string) $row->schedule_windows, true);
                $first = is_array($windows) ? ($windows[0] ?? null) : null;

                DB::table('parental_controls')
                    ->where('id', $row->id)
                    ->update([
                        'allowed_start_time' => is_array($first) ? ($first['start'] ?? null) : null,
                        'allowed_end_time' => is_array($first) ? ($first['end'] ?? null) : null,
                    ]);
            });

        Schema::table('parental_controls', function (Blueprint $table) {
            $table->dropColumn('schedule_windows');
        });
    }
};
