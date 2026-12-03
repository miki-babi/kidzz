<?php

namespace Tests\Feature\Admin;

use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SkillCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_skill(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $response = $this->actingAs($admin)->post('/admin/skills', [
            'name' => 'Matching',
            'slug' => 'matching',
            'description' => 'Visual matching ability',
            'category' => 'Pre-Game Domain',
            'max_score' => 3,
            'is_active' => true,
            'is_scored' => true,
        ]);

        $skill = Skill::query()->where('slug', 'matching')->first();

        $this->assertNotNull($skill);
        $response->assertRedirect("/admin/skills/{$skill->id}/edit");
        $this->assertSame('Matching', $skill->name);
        $this->assertSame(3, $skill->max_score);
    }

    public function test_skill_creation_validates_required_fields(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->post('/admin/skills', [])
            ->assertSessionHasErrors(['name', 'slug', 'category', 'max_score']);
    }

    public function test_skill_slug_must_be_unique(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        Skill::query()->create([
            'name' => 'Existing',
            'slug' => 'taken',
            'category' => 'Test',
            'max_score' => 3,
        ]);

        $this->actingAs($admin)
            ->post('/admin/skills', [
                'name' => 'Duplicate',
                'slug' => 'taken',
                'category' => 'Test',
                'max_score' => 3,
                'is_active' => true,
                'is_scored' => true,
            ])
            ->assertSessionHasErrors(['slug']);
    }

    public function test_admin_can_update_skill(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $skill = Skill::query()->create([
            'name' => 'Old name',
            'slug' => 'old-slug',
            'category' => 'Test',
            'max_score' => 3,
        ]);

        $this->actingAs($admin)
            ->put("/admin/skills/{$skill->id}", [
                'name' => 'New name',
                'slug' => 'old-slug',
                'category' => 'Test',
                'max_score' => 5,
                'is_active' => false,
                'is_scored' => true,
            ])
            ->assertRedirect("/admin/skills/{$skill->id}/edit");

        $skill->refresh();
        $this->assertSame('New name', $skill->name);
        $this->assertSame(5, $skill->max_score);
        $this->assertFalse($skill->is_active);
    }

    public function test_admin_can_delete_skill(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $skill = Skill::query()->create([
            'name' => 'Doomed',
            'slug' => 'doomed',
            'category' => 'Test',
            'max_score' => 3,
        ]);

        $this->actingAs($admin)
            ->delete("/admin/skills/{$skill->id}")
            ->assertRedirect('/admin/skills');

        $this->assertDatabaseMissing('skills', ['id' => $skill->id]);
    }

    public function test_non_admin_cannot_manage_skills(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)
            ->post('/admin/skills', [
                'name' => 'Nope',
                'slug' => 'nope',
                'category' => 'Test',
                'max_score' => 1,
                'is_active' => true,
                'is_scored' => true,
            ])
            ->assertForbidden();
    }
}
