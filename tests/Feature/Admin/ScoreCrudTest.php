<?php

namespace Tests\Feature\Admin;

use App\Models\Score;
use App\Models\Skill;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ScoreCrudTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_score(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $user = User::factory()->create();
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Test',
            'max_score' => 3,
        ]);

        $response = $this->actingAs($admin)->post('/admin/scores', [
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 2,
        ]);

        $score = Score::query()->where('user_id', $user->id)->first();

        $this->assertNotNull($score);
        $response->assertRedirect("/admin/scores/{$score->id}/edit");
        $this->assertSame(2, $score->score);
    }

    public function test_duplicate_user_skill_pair_is_rejected(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $user = User::factory()->create();
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Test',
            'max_score' => 3,
        ]);

        Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 1,
        ]);

        $this->actingAs($admin)
            ->post('/admin/scores', [
                'user_id' => $user->id,
                'skill_id' => $skill->id,
                'score' => 2,
            ])
            ->assertSessionHasErrors(['skill_id']);
    }

    public function test_admin_can_update_score(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $user = User::factory()->create();
        $skill = Skill::query()->create([
            'name' => 'Attention',
            'slug' => 'attention',
            'category' => 'Test',
            'max_score' => 3,
        ]);
        $score = Score::query()->create([
            'user_id' => $user->id,
            'skill_id' => $skill->id,
            'score' => 1,
        ]);

        $this->actingAs($admin)
            ->put("/admin/scores/{$score->id}", [
                'user_id' => $user->id,
                'skill_id' => $skill->id,
                'score' => 3,
            ])
            ->assertRedirect("/admin/scores/{$score->id}/edit");

        $this->assertSame(3, $score->refresh()->score);
    }

    public function test_admin_can_delete_score(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $score = Score::query()->create([
            'user_id' => User::factory()->create()->id,
            'skill_id' => Skill::query()->create([
                'name' => 'Attention',
                'slug' => 'attention',
                'category' => 'Test',
                'max_score' => 3,
            ])->id,
            'score' => 1,
        ]);

        $this->actingAs($admin)
            ->delete("/admin/scores/{$score->id}")
            ->assertRedirect('/admin/scores');

        $this->assertDatabaseMissing('scores', ['id' => $score->id]);
    }

    public function test_user_search_endpoint_returns_matches(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        User::factory()->create(['name' => 'Abebe Bikila']);
        User::factory()->create(['name' => 'Someone Else']);

        $response = $this->actingAs($admin)
            ->getJson('/admin/users/search?q=abebe');

        $response->assertOk();
        $users = $response->json('users');
        $this->assertCount(1, $users);
        $this->assertSame('Abebe Bikila', $users[0]['name']);
    }
}
