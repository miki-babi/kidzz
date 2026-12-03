<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreScoreRequest;
use App\Http\Requests\Admin\UpdateScoreRequest;
use App\Models\Score;
use App\Models\Skill;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ScoreController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Score::query()->with(['user:id,name,email', 'skill:id,name']);

        $search = trim((string) $request->input('q', ''));

        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->whereHas('user', fn ($users) => $users->where('name', 'like', "%{$search}%"))
                    ->orWhereHas('skill', fn ($skills) => $skills->where('name', 'like', "%{$search}%"));
            });
        }

        $sort = (string) $request->input('sort', 'created_at');
        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';
        $sortable = ['score', 'created_at', 'updated_at'];

        if (! in_array($sort, $sortable, true)) {
            $sort = 'created_at';
        }

        $scores = $query
            ->orderBy($sort, $direction)
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/scores/index', [
            'scores' => $scores,
            'query' => [
                'q' => $search,
                'sort' => $sort,
                'direction' => $direction,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/scores/form', [
            'score' => null,
            'skills' => $this->skillOptions(),
            'initialUser' => null,
        ]);
    }

    public function store(StoreScoreRequest $request): RedirectResponse
    {
        $score = Score::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Score created.']);

        return redirect()
            ->route('admin.scores.edit', $score);
    }

    public function edit(Score $score): Response
    {
        $score->load(['user:id,name,email', 'skill:id,name']);

        return Inertia::render('admin/scores/form', [
            'score' => $score,
            'skills' => $this->skillOptions(),
            'initialUser' => $score->user,
        ]);
    }

    public function update(UpdateScoreRequest $request, Score $score): RedirectResponse
    {
        $score->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Score saved.']);

        return redirect()
            ->route('admin.scores.edit', $score);
    }

    public function destroy(Score $score): RedirectResponse
    {
        $score->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Score deleted.']);

        return redirect()
            ->route('admin.scores.index');
    }

    /**
     * @return list<array{id: int, name: string}>
     */
    private function skillOptions(): array
    {
        $options = [];

        foreach (Skill::query()->orderBy('name')->get(['id', 'name']) as $skill) {
            $options[] = [
                'id' => $skill->id,
                'name' => $skill->name,
            ];
        }

        return $options;
    }
}
