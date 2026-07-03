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
        Schema::table('games', function (Blueprint $table) {
            if (! Schema::hasColumn('games', 'hint_penalty_threshold')) {
                $table->unsignedInteger('hint_penalty_threshold')
                    ->nullable()
                    ->after('hints');
            }

            if (! Schema::hasColumn('games', 'retry_penalty_threshold')) {
                $table->unsignedInteger('retry_penalty_threshold')
                    ->nullable()
                    ->after('hint_penalty_threshold');
            }

            if (! Schema::hasColumn('games', 'score_regression')) {
                $table->unsignedInteger('score_regression')
                    ->default(0)
                    ->after('retry_penalty_threshold');
            }

            if (! Schema::hasColumn('games', 'skill_regressions')) {
                $table->json('skill_regressions')
                    ->nullable()
                    ->after('score_regression');
            }
        });

        Schema::table('game_scores', function (Blueprint $table) {
            if (! Schema::hasColumn('game_scores', 'hint_count')) {
                $table->unsignedInteger('hint_count')->default(0)->after('hint_used');
            }

            if (! Schema::hasColumn('game_scores', 'retry_count')) {
                $table->unsignedInteger('retry_count')->default(0)->after('hint_count');
            }

            if (! Schema::hasColumn('game_scores', 'regression_applied')) {
                $table->unsignedInteger('regression_applied')
                    ->default(0)
                    ->after('retry_count');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('games', function (Blueprint $table) {
            $columns = [
                'hint_penalty_threshold',
                'retry_penalty_threshold',
                'score_regression',
                'skill_regressions',
            ];

            $existingColumns = array_filter(
                $columns,
                fn (string $column): bool => Schema::hasColumn('games', $column),
            );

            if ($existingColumns !== []) {
                $table->dropColumn($existingColumns);
            }
        });

        Schema::table('game_scores', function (Blueprint $table) {
            $columns = [
                'hint_count',
                'retry_count',
                'regression_applied',
            ];

            $existingColumns = array_filter(
                $columns,
                fn (string $column): bool => Schema::hasColumn('game_scores', $column),
            );

            if ($existingColumns !== []) {
                $table->dropColumn($existingColumns);
            }
        });
    }
};
