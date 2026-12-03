<?php

namespace Database\Seeders;

use App\Models\Skill;
use Illuminate\Database\Seeder;

class SkillSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $skills = [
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

        foreach ($skills as $skill) {
            Skill::query()->updateOrCreate(
                ['slug' => $skill['slug']],
                [
                    'name' => $skill['name'],
                    'description' => $skill['description'],
                    'category' => $skill['category'],
                    'is_active' => true,
                    'is_scored' => $skill['is_scored'],
                    'max_score' => $skill['max_score'],
                ],
            );
        }

        Skill::query()
            ->whereNotIn('slug', collect($skills)->pluck('slug')->all())
            ->delete();
    }
}
