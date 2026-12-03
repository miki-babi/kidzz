<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Admin\NormalizeGamePayload;
use App\Enums\GameEngine;
use App\Enums\GameLevel;
use App\Enums\GameStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreGameRequest;
use App\Http\Requests\Admin\UpdateGameRequest;
use App\Models\Game;
use App\Models\Skill;
use App\Support\VoiceLanguage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GameController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Game::query();

        $search = trim((string) $request->input('q', ''));

        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('name', 'like', "%{$search}%")
                    ->orWhere('routePath', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        $engine = (string) $request->input('engine', '');

        if ($engine !== '' && GameEngine::tryFrom($engine) !== null) {
            $query->where('engine', $engine);
        }

        $status = (string) $request->input('status', '');

        if ($status !== '' && GameStatus::tryFrom($status) !== null) {
            $query->where('status', $status);
        }

        $level = (string) $request->input('level', '');

        if ($level !== '' && GameLevel::tryFrom((int) $level) !== null) {
            $query->where('level', (int) $level);
        }

        $sort = (string) $request->input('sort', 'name');
        $direction = $request->input('direction') === 'desc' ? 'desc' : 'asc';
        $sortable = ['name', 'routePath', 'engine', 'status', 'level', 'category', 'updated_at'];

        if (! in_array($sort, $sortable, true)) {
            $sort = 'name';
        }

        $perPage = (int) $request->input('per_page', 25);

        if (! in_array($perPage, [10, 15, 25, 50, 100], true)) {
            $perPage = 25;
        }

        $games = $query
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString()
            ->through(fn (Game $game): array => [
                'id' => $game->id,
                'name' => $game->name,
                'routePath' => $game->routePath,
                'engine' => $game->engine?->value,
                'engine_label' => $game->engine?->label(),
                'status' => $game->status?->value,
                'status_label' => $game->status?->label(),
                'level' => $game->level?->value,
                'level_label' => $game->level?->label(),
                'category' => $game->category,
                'thumbnail' => $game->thumbnail,
                'hint_penalty_threshold' => $game->hint_penalty_threshold,
                'retry_penalty_threshold' => $game->retry_penalty_threshold,
                'updated_at' => $game->updated_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/games/index', [
            'games' => $games,
            'query' => [
                'q' => $search,
                'engine' => $engine,
                'status' => $status,
                'level' => $level,
                'per_page' => $perPage,
                'sort' => $sort,
                'direction' => $direction,
            ],
            'engines' => $this->engineOptions(),
            'statuses' => collect(GameStatus::cases())
                ->map(fn (GameStatus $gameStatus): array => [
                    'value' => $gameStatus->value,
                    'label' => $gameStatus->label(),
                ])
                ->all(),
            'levels' => collect(GameLevel::cases())
                ->map(fn (GameLevel $gameLevel): array => [
                    'value' => $gameLevel->value,
                    'label' => $gameLevel->label(),
                ])
                ->all(),
            'stats' => $this->catalogStats(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/games/form', [
            'game' => null,
            ...$this->formProps(),
        ]);
    }

    public function store(StoreGameRequest $request, NormalizeGamePayload $normalize): RedirectResponse
    {
        $data = $normalize->handle($request->validated());
        $data['created_by'] = $request->user()->id;

        $game = Game::query()->create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Game created.']);

        if ($game->engine === GameEngine::Shading) {
            return redirect()->route('shading.builder.edit', $game);
        }

        if ($game->engine === GameEngine::Tracing) {
            return redirect()->route('tracing.builder.edit', $game);
        }

        return redirect()->route('admin.games.edit', $game);
    }

    public function edit(Game $game): Response
    {
        return Inertia::render('admin/games/form', [
            'game' => $this->serializeGame($game),
            ...$this->formProps(),
        ]);
    }

    public function update(UpdateGameRequest $request, Game $game, NormalizeGamePayload $normalize): RedirectResponse
    {
        $data = $normalize->handle($request->validated());

        $game->update($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Game saved.']);

        return redirect()->route('admin.games.edit', $game);
    }

    public function destroy(Request $request, Game $game): RedirectResponse
    {
        $game->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Game deleted.']);

        return $this->backToIndex($request);
    }

    public function bulk(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'action' => ['required', 'string', 'in:activate,deactivate,delete'],
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:games,id'],
        ]);

        $games = Game::query()->whereIn('id', $validated['ids']);
        $action = (string) $validated['action'];

        match ($action) {
            'activate' => $games->update(['status' => GameStatus::Active]),
            'deactivate' => $games->update(['status' => GameStatus::Inactive]),
            'delete' => $games->delete(),
            default => throw new \LogicException('Unexpected bulk action.'),
        };

        $messages = [
            'activate' => 'Games activated.',
            'deactivate' => 'Games deactivated.',
            'delete' => 'Games deleted.',
        ];
        $message = $messages[$action];

        Inertia::flash('toast', ['type' => 'success', 'message' => $message]);

        return $this->backToIndex($request);
    }

    /**
     * Redirect back to the games index while preserving the active filters
     * and page, so list mutations (bulk actions, delete, status toggles)
     * don't lose the admin's place. Only the query string is carried over,
     * rebuilt on the index route — never the raw referer URL.
     */
    private function backToIndex(Request $request): RedirectResponse
    {
        $referer = (string) $request->headers->get('referer');
        $refererPath = (string) parse_url($referer, PHP_URL_PATH);
        $refererQuery = parse_url($referer, PHP_URL_QUERY);

        $indexUrl = route('admin.games.index');

        if ($refererPath === '/admin/games' && is_string($refererQuery) && $refererQuery !== '') {
            return redirect()->to($indexUrl.'?'.$refererQuery);
        }

        return redirect()->to($indexUrl);
    }

    public function duplicate(Request $request, Game $game): RedirectResponse
    {
        $copy = $game->replicate();
        $copy->name = $this->uniqueCopyName($game->name);
        $copy->routePath = $this->uniqueCopyRoutePath($game->routePath);
        $copy->status = GameStatus::Draft;
        $copy->created_by = $request->user()->id;
        $copy->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Game duplicated as draft.']);

        return redirect()->route('admin.games.edit', $copy);
    }

    private function uniqueCopyName(string $name): string
    {
        $candidate = $name.' (copy)';
        $suffix = 2;

        while (Game::query()->where('name', $candidate)->exists()) {
            $candidate = $name.' (copy '.$suffix.')';
            $suffix++;
        }

        return $candidate;
    }

    private function uniqueCopyRoutePath(string $routePath): string
    {
        $candidate = $routePath.'-copy';
        $suffix = 2;

        while (Game::query()->where('routePath', $candidate)->exists()) {
            $candidate = $routePath.'-copy-'.$suffix;
            $suffix++;
        }

        return $candidate;
    }

    /**
     * Catalog-wide counts for the summary stat cards. Deliberately
     * independent of the active filters so the cards stay stable while
     * filtering.
     *
     * @return array{total: int, active: int, inactive: int, draft: int, by_engine: array<string, int>}
     */
    private function catalogStats(): array
    {
        $counts = Game::query()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $byEngine = Game::query()
            ->selectRaw('engine, count(*) as aggregate')
            ->groupBy('engine')
            ->pluck('aggregate', 'engine');

        return [
            'total' => (int) $counts->sum(),
            'active' => (int) ($counts[GameStatus::Active->value] ?? 0),
            'inactive' => (int) ($counts[GameStatus::Inactive->value] ?? 0),
            'draft' => (int) ($counts[GameStatus::Draft->value] ?? 0),
            'by_engine' => $byEngine
                ->mapWithKeys(fn ($count, $engine): array => [(string) $engine => (int) $count])
                ->all(),
        ];
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function engineOptions(): array
    {
        $options = [];

        foreach (GameEngine::cases() as $engine) {
            $options[] = [
                'value' => $engine->value,
                'label' => $engine->label(),
            ];
        }

        return $options;
    }

    /**
     * @return array<string, mixed>
     */
    private function formProps(): array
    {
        return [
            'engines' => $this->engineOptions(),
            'statuses' => collect(GameStatus::cases())
                ->map(fn (GameStatus $status): array => [
                    'value' => $status->value,
                    'label' => $status->label(),
                ])
                ->all(),
            'levels' => collect(GameLevel::cases())
                ->map(fn (GameLevel $level): array => [
                    'value' => $level->value,
                    'label' => $level->label(),
                ])
                ->all(),
            'skills' => Skill::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'slug', 'max_score'])
                ->map(fn (Skill $skill): array => [
                    'id' => $skill->id,
                    'name' => $skill->name,
                    'slug' => $skill->slug,
                    'max_score' => $skill->max_score,
                ])
                ->all(),
            'voiceLanguages' => collect(VoiceLanguage::codes())
                ->map(fn (string $code): array => [
                    'value' => $code,
                    'label' => strtoupper($code),
                ])
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function serializeGame(Game $game): array
    {
        return [
            'id' => $game->id,
            'name' => $game->name,
            'description' => $game->description,
            'category' => $game->category,
            'routePath' => $game->routePath,
            'engine' => $game->engine?->value,
            'available_on_web' => $game->available_on_web,
            'available_on_mobile' => $game->available_on_mobile,
            'imagePath' => $game->imagePath,
            'status' => $game->status?->value,
            'level' => $game->level?->value,
            'min_age' => $game->min_age,
            'max_age' => $game->max_age,
            'target_skills' => $game->target_skills,
            'skill_awards' => $game->skill_awards,
            'hints' => $game->hints,
            'hint_penalty_threshold' => $game->hint_penalty_threshold,
            'retry_penalty_threshold' => $game->retry_penalty_threshold,
            'score_regression' => $game->score_regression,
            'skill_regressions' => $game->skill_regressions,
            'learning_objectives' => $game->learning_objectives,
            'sensory_characteristics' => $game->sensory_characteristics,
            'gameplay' => $game->gameplay,
            'matching_config' => $game->matching_config,
            'emotions_config' => $game->emotions_config,
            'story_config' => $game->story_config,
            'speech_config' => $game->speech_config,
        ];
    }
}
