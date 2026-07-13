<?php

namespace Tests\Feature;

use App\Filament\Resources\Skills\SkillResource;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SkillResourceGlobalSearchTest extends TestCase
{
    use RefreshDatabase;

    public function test_skill_global_search_uses_name_column(): void
    {
        $admin = User::factory()->create([
            'is_admin' => true,
        ]);

        Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Foundation',
            'is_active' => true,
        ]);

        $this->actingAs($admin);

        $results = SkillResource::getGlobalSearchResults('Atten');

        $this->assertNotEmpty($results);
        $this->assertTrue(
            $results->contains(fn ($result): bool => str_contains((string) $result->title, 'Attention')),
        );
    }
}
