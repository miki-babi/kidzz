<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('region_results', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('game_attempt_check_id')->constrained()->cascadeOnDelete();
            $table->foreignId('game_region_id')->nullable()->constrained()->nullOnDelete();
            $table->string('region_key');
            $table->decimal('coverage', 8, 4);
            $table->decimal('color_accuracy', 8, 4);
            $table->boolean('passed');
            $table->timestamps();

            $table->unique(['game_attempt_check_id', 'region_key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('region_results');
    }
};
