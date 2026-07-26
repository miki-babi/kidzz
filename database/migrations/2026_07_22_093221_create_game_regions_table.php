<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('game_regions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('game_version_id')->constrained()->cascadeOnDelete();
            $table->string('key');
            $table->string('name');
            $table->string('mask_color', 7);
            $table->string('target_color', 7);
            $table->boolean('required')->default(true);
            $table->decimal('required_coverage', 5, 4)->default(0.8000);
            $table->unsignedSmallInteger('color_tolerance')->default(40);
            $table->text('hint')->nullable();
            $table->unsignedInteger('points')->default(10);
            $table->unsignedInteger('sort_order')->default(0);
            $table->unsignedInteger('pixel_count')->default(0);
            $table->json('bounds_json')->nullable();
            $table->timestamps();

            $table->unique(['game_version_id', 'key']);
            $table->unique(['game_version_id', 'mask_color']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('game_regions');
    }
};
