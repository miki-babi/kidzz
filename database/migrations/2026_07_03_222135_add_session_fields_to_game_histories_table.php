<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('game_histories', function (Blueprint $table) {
            if (! Schema::hasColumn('game_histories', 'session_score')) {
                $table->unsignedInteger('session_score')->nullable()->after('duration');
            }

            if (! Schema::hasColumn('game_histories', 'hint_count')) {
                $table->unsignedInteger('hint_count')->default(0)->after('session_score');
            }

            if (! Schema::hasColumn('game_histories', 'retry_count')) {
                $table->unsignedInteger('retry_count')->default(0)->after('hint_count');
            }

            if (! Schema::hasColumn('game_histories', 'regression_applied')) {
                $table->unsignedInteger('regression_applied')->default(0)->after('retry_count');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('game_histories', function (Blueprint $table) {
            $table->dropColumn([
                'session_score',
                'hint_count',
                'retry_count',
                'regression_applied',
            ]);
        });
    }
};
