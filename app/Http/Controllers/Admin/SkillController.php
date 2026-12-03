<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSkillRequest;
use App\Http\Requests\Admin\UpdateSkillRequest;
use App\Models\Skill;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SkillController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Skill::query();

        $search = trim((string) $request->input('q', ''));

        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('slug', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        $sort = (string) $request->input('sort', 'name');
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';
        $sortable = ['name', 'slug', 'category', 'max_score', 'created_at', 'updated_at'];

        if (! in_array($sort, $sortable, true)) {
            $sort = 'name';
        }

        $skills = $query
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/skills/index', [
            'skills' => $skills,
            'query' => [
                'q' => $search,
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/skills/form', [
            'skill' => null,
        ]);
    }

    public function store(StoreSkillRequest $request): RedirectResponse
    {
        $skill = Skill::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Skill created.']);

        return redirect()
            ->route('admin.skills.edit', $skill);
    }

    public function edit(Skill $skill): Response
    {
        return Inertia::render('admin/skills/form', [
            'skill' => $skill,
        ]);
    }

    public function update(UpdateSkillRequest $request, Skill $skill): RedirectResponse
    {
        $skill->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Skill saved.']);

        return redirect()
            ->route('admin.skills.edit', $skill);
    }

    public function destroy(Skill $skill): RedirectResponse
    {
        $skill->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Skill deleted.']);

        return redirect()
            ->route('admin.skills.index');
    }
}
