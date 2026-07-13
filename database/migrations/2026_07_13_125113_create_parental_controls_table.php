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
        Schema::create('parental_controls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->boolean('schedule_enabled')->default(false);
            $table->time('allowed_start_time')->nullable();
            $table->time('allowed_end_time')->nullable();
            $table->boolean('daily_limit_enabled')->default(false);
            $table->unsignedSmallInteger('daily_limit_minutes')->nullable();
            $table->string('timezone')->default('Africa/Addis_Ababa');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('parental_controls');
    }
};
