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
        Schema::table('skill_score_histories', function (Blueprint $table) {
            $table->dropForeign(['game_id']);
            $table->dropForeign(['game_history_id']);
        });

        Schema::table('skill_score_histories', function (Blueprint $table) {
            $table->foreignId('game_id')->nullable()->change();
            $table->foreignId('game_history_id')->nullable()->change();
            $table->timestamp('occurred_at')->nullable()->after('context');
        });

        Schema::table('skill_score_histories', function (Blueprint $table) {
            $table->foreign('game_id')->references('id')->on('games')->cascadeOnDelete();
            $table->foreign('game_history_id')->references('id')->on('game_histories')->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('skill_score_histories', function (Blueprint $table) {
            $table->dropForeign(['game_id']);
            $table->dropForeign(['game_history_id']);
            $table->dropColumn('occurred_at');
        });

        Schema::table('skill_score_histories', function (Blueprint $table) {
            $table->foreignId('game_id')->nullable(false)->change();
            $table->foreignId('game_history_id')->nullable(false)->change();
            $table->foreign('game_id')->references('id')->on('games')->cascadeOnDelete();
            $table->foreign('game_history_id')->references('id')->on('game_histories')->cascadeOnDelete();
        });
    }
};
