<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('app_audio_settings', function (Blueprint $table) {
            $table->id();
            $table->string('background_music')->nullable();
            $table->json('encouragement_correct')->nullable();
            $table->json('encouragement_wrong')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_audio_settings');
    }
};
