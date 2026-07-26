<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('game_attempts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('game_id')->constrained()->cascadeOnDelete();
            $table->foreignId('game_version_id')->constrained()->cascadeOnDelete();
            $table->foreignId('game_history_id')->nullable()->constrained()->nullOnDelete();
            $table->string('status')->default('in_progress');
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->unsignedTinyInteger('score')->nullable();
            $table->unsignedTinyInteger('stars')->nullable();
            $table->unsignedInteger('check_count')->default(0);
            $table->unsignedInteger('hint_count')->default(0);
            $table->unsignedInteger('undo_count')->default(0);
            $table->unsignedInteger('redo_count')->default(0);
            $table->decimal('overall_coverage', 8, 4)->nullable();
            $table->decimal('overall_color_accuracy', 8, 4)->nullable();
            $table->decimal('out_of_bounds_percentage', 8, 4)->nullable();
            $table->json('summary_json')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['status', 'started_at']);
            $table->index('game_version_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('game_attempts');
    }
};
