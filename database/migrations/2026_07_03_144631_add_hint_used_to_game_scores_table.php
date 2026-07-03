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
        Schema::table('game_scores', function (Blueprint $table) {
            if (! Schema::hasColumn('game_scores', 'hint_used')) {
                $table->boolean('hint_used')->default(false)->after('score');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('game_scores', function (Blueprint $table) {
            if (Schema::hasColumn('game_scores', 'hint_used')) {
                $table->dropColumn('hint_used');
            }
        });
    }
};
