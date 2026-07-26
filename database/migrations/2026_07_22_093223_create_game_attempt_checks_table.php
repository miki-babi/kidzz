<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('game_attempt_checks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('game_attempt_id')->constrained()->cascadeOnDelete();
            $table->string('idempotency_token');
            $table->unsignedInteger('sequence');
            $table->unsignedTinyInteger('score');
            $table->unsignedTinyInteger('stars');
            $table->boolean('completed');
            $table->decimal('overall_coverage', 8, 4);
            $table->decimal('overall_color_accuracy', 8, 4);
            $table->decimal('out_of_bounds_percentage', 8, 4);
            $table->json('response_json');
            $table->timestamps();

            $table->unique(['game_attempt_id', 'idempotency_token']);
            $table->unique(['game_attempt_id', 'sequence']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('game_attempt_checks');
    }
};
