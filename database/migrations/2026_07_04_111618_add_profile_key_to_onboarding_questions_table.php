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
        Schema::table('onboarding_questions', function (Blueprint $table) {
            $table->string('profile_key')->nullable()->after('default_choice_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('onboarding_questions', function (Blueprint $table) {
            $table->dropColumn('profile_key');
        });
    }
};
