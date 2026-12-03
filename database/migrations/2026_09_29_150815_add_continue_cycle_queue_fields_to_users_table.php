<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->unsignedInteger('continue_cycles_since_rerank')->default(0)->after('onboarded');
            $table->json('game_queue_snapshot')->nullable()->after('continue_cycles_since_rerank');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['continue_cycles_since_rerank', 'game_queue_snapshot']);
        });
    }
};
