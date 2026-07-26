<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('game_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('game_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version');
            $table->string('state')->default('draft');
            $table->unsignedInteger('revision')->default(1);
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->string('original_artwork_path')->nullable();
            $table->string('preview_artwork_path')->nullable();
            $table->string('thumbnail_path')->nullable();
            $table->string('mask_path')->nullable();
            $table->json('editor_state')->nullable();
            $table->json('settings')->nullable();
            $table->json('rewards')->nullable();
            $table->json('definition_json')->nullable();
            $table->decimal('difficulty_score', 8, 2)->nullable();
            $table->unsignedTinyInteger('difficulty_level')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->unique(['game_id', 'version']);
            $table->index(['game_id', 'state', 'published_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('game_versions');
    }
};
