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
        if (! Schema::hasTable('game_scores')) {
            Schema::create('game_scores', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->foreignId('game_id')->constrained()->cascadeOnDelete();
                $table->unsignedTinyInteger('score');
                $table->timestamps();

                $table->unique(['user_id', 'game_id']);
            });

            return;
        }

        Schema::table('game_scores', function (Blueprint $table) {
            if (! $this->indexExists('game_scores', 'game_scores_user_id_game_id_unique')) {
                $table->unique(['user_id', 'game_id']);
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('game_scores');
    }

    private function indexExists(string $table, string $index): bool
    {
        $indexes = Schema::getIndexes($table);

        foreach ($indexes as $existingIndex) {
            if (($existingIndex['name'] ?? null) === $index) {
                return true;
            }
        }

        return false;
    }
};
