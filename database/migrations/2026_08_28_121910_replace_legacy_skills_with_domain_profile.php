<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $now = now();
        $domainSkills = [
            [
                'name' => 'Digital Interaction',
                'slug' => 'digital-interaction',
                'category' => 'Pre-Game Domain',
                'description' => 'Purposeful tapping, dragging, and swiping on touch screens.',
                'is_scored' => true,
                'max_score' => 3,
            ],
            [
                'name' => 'Attention',
                'slug' => 'attention',
                'category' => 'Pre-Game Domain',
                'description' => 'Orienting to a shared target and sustaining engagement.',
                'is_scored' => true,
                'max_score' => 3,
            ],
            [
                'name' => 'Communication',
                'slug' => 'communication',
                'category' => 'Pre-Game Domain',
                'description' => 'Expressing wants through gestures, signs, AAC, words, or phrases.',
                'is_scored' => true,
                'max_score' => 3,
            ],
            [
                'name' => 'Instruction Following',
                'slug' => 'instruction-following',
                'category' => 'Pre-Game Domain',
                'description' => 'Following one-step and two-step spoken directions.',
                'is_scored' => true,
                'max_score' => 3,
            ],
            [
                'name' => 'Cognitive / Matching',
                'slug' => 'matching',
                'category' => 'Pre-Game Domain',
                'description' => 'Searching, selecting, matching, sorting, and simple problem solving.',
                'is_scored' => true,
                'max_score' => 3,
            ],
            [
                'name' => 'Flexibility / Regulation',
                'slug' => 'flexibility-regulation',
                'category' => 'Pre-Game Domain',
                'description' => 'Recovering from mistakes and trying another strategy.',
                'is_scored' => true,
                'max_score' => 3,
            ],
            [
                'name' => 'Sensory Sensitivity',
                'slug' => 'sensory-sensitivity',
                'category' => 'Pre-Game Filter',
                'description' => 'Default sound and visual intensity filter for gameplay.',
                'is_scored' => false,
                'max_score' => 3,
            ],
        ];

        if (! DB::table('skills')->exists()) {
            return;
        }

        if (Schema::hasTable('games')) {
            DB::table('games')->update([
                'target_skills' => json_encode([]),
                'skill_awards' => json_encode([]),
                'skill_regressions' => json_encode([]),
                'updated_at' => $now,
            ]);
        }

        foreach ($domainSkills as $skill) {
            DB::table('skills')->updateOrInsert(
                ['slug' => $skill['slug']],
                array_merge($skill, [
                    'is_active' => true,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]),
            );
        }

        DB::table('skills')
            ->whereNotIn('slug', array_column($domainSkills, 'slug'))
            ->delete();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $now = now();

        $legacySkills = [
            ['name' => 'Sorting', 'slug' => 'sorting', 'category' => 'Foundation', 'description' => 'Categorization and sorting'],
            ['name' => 'Patterns', 'slug' => 'patterns', 'category' => 'Foundation', 'description' => 'Pattern recognition'],
            ['name' => 'Memory', 'slug' => 'memory', 'category' => 'Foundation', 'description' => 'Working and visual memory'],
            ['name' => 'Sequencing', 'slug' => 'sequencing', 'category' => 'Cognitive', 'description' => 'Order and sequence understanding'],
            ['name' => 'Cause & Effect', 'slug' => 'cause-effect', 'category' => 'Cognitive', 'description' => 'Understanding actions and outcomes'],
            ['name' => 'Social', 'slug' => 'social', 'category' => 'Social', 'description' => 'Social awareness and interaction'],
            ['name' => 'Hygiene', 'slug' => 'hygiene', 'category' => 'Daily Living', 'description' => 'Self-care routines'],
            ['name' => 'Dressing', 'slug' => 'dressing', 'category' => 'Daily Living', 'description' => 'Dressing and clothing skills'],
            ['name' => 'Language', 'slug' => 'language', 'category' => 'Communication', 'description' => 'Expressive and receptive language'],
            ['name' => 'Social Interaction', 'slug' => 'social-interaction', 'category' => 'Social', 'description' => 'Peer and social play skills'],
            ['name' => 'Fine Motor', 'slug' => 'fine-motor', 'category' => 'Motor', 'description' => 'Hand control and precise movement'],
            ['name' => 'Color Recognition', 'slug' => 'color-recognition', 'category' => 'Cognitive', 'description' => 'Identifying and applying colors'],
        ];

        foreach ($legacySkills as $skill) {
            DB::table('skills')->updateOrInsert(
                ['slug' => $skill['slug']],
                array_merge($skill, [
                    'is_active' => true,
                    'is_scored' => true,
                    'max_score' => 100,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]),
            );
        }

        DB::table('skills')
            ->whereIn('slug', ['digital-interaction', 'instruction-following', 'flexibility-regulation', 'sensory-sensitivity'])
            ->delete();
    }
};
