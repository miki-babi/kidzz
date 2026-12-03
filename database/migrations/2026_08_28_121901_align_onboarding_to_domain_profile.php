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
        Schema::table('skills', function (Blueprint $table) {
            if (! Schema::hasColumn('skills', 'is_scored')) {
                $table->boolean('is_scored')->default(true)->after('is_active');
            }

            if (! Schema::hasColumn('skills', 'max_score')) {
                $table->unsignedTinyInteger('max_score')->default(3)->after('is_scored');
            }
        });

        Schema::table('onboarding_questions', function (Blueprint $table) {
            if (! Schema::hasColumn('onboarding_questions', 'title')) {
                $table->string('title')->nullable()->after('step_id');
            }

            if (! Schema::hasColumn('onboarding_questions', 'domain')) {
                $table->string('domain')->nullable()->after('question');
            }

            if (! Schema::hasColumn('onboarding_questions', 'visibility_rule')) {
                $table->json('visibility_rule')->nullable()->after('profile_key');
            }

            if (! Schema::hasColumn('onboarding_questions', 'affects_scoring')) {
                $table->boolean('affects_scoring')->default(true)->after('visibility_rule');
            }
        });

        Schema::table('onboarding_question_choices', function (Blueprint $table) {
            if (! Schema::hasColumn('onboarding_question_choices', 'is_provisional')) {
                $table->boolean('is_provisional')->default(false)->after('order');
            }
        });

        Schema::table('user_profiles', function (Blueprint $table) {
            if (! Schema::hasColumn('user_profiles', 'sensory_sensitivity')) {
                $table->string('sensory_sensitivity')->nullable()->after('speech_level');
            }

            if (! Schema::hasColumn('user_profiles', 'domain_confidence')) {
                $table->json('domain_confidence')->nullable()->after('sensory_sensitivity');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('user_profiles', function (Blueprint $table) {
            if (Schema::hasColumn('user_profiles', 'domain_confidence')) {
                $table->dropColumn('domain_confidence');
            }

            if (Schema::hasColumn('user_profiles', 'sensory_sensitivity')) {
                $table->dropColumn('sensory_sensitivity');
            }
        });

        Schema::table('onboarding_question_choices', function (Blueprint $table) {
            if (Schema::hasColumn('onboarding_question_choices', 'is_provisional')) {
                $table->dropColumn('is_provisional');
            }
        });

        Schema::table('onboarding_questions', function (Blueprint $table) {
            if (Schema::hasColumn('onboarding_questions', 'affects_scoring')) {
                $table->dropColumn('affects_scoring');
            }

            if (Schema::hasColumn('onboarding_questions', 'visibility_rule')) {
                $table->dropColumn('visibility_rule');
            }

            if (Schema::hasColumn('onboarding_questions', 'domain')) {
                $table->dropColumn('domain');
            }

            if (Schema::hasColumn('onboarding_questions', 'title')) {
                $table->dropColumn('title');
            }
        });

        Schema::table('skills', function (Blueprint $table) {
            if (Schema::hasColumn('skills', 'max_score')) {
                $table->dropColumn('max_score');
            }

            if (Schema::hasColumn('skills', 'is_scored')) {
                $table->dropColumn('is_scored');
            }
        });
    }
};
