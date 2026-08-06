<?php

namespace App\Http\Controllers;

use App\Enums\GameQueueStatus;
use App\Models\Game;
use App\Models\OnboardingQuestion;
use App\Models\OnboardingQuestionChoice;
use App\Models\Score;
use App\Models\Skill;
use App\Models\UserGameQueue;
use App\Services\PlayerProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SduiController extends Controller
{
    public function __construct(
        private PlayerProgressService $playerProgressService,
    ) {}

    public function getScreen(string $screenName, Request $request): JsonResponse
    {
        return match ($screenName) {
            'landing' => $this->landing(),
            'auth/login' => $this->authLogin(),
            'auth/register' => $this->authRegister(),
            'dashboard' => $this->dashboard($request),
            'games' => $this->games($request),
            'games/results' => $this->gamesResults($request),
            'parents' => $this->parents($request),
            'parents/controls' => $this->parentsControls($request),
            'settings/profile' => $this->settingsProfile($request),
            'settings/security' => $this->settingsSecurity($request),
            'onboarding' => $this->onboarding($request),
            default => response()->json(['error' => 'Screen not found'], 404),
        };
    }

    public function getGameEngine(string $gameId, string $engineType, Request $request): JsonResponse
    {
        $game = is_numeric($gameId)
            ? Game::query()->playable()->find((int) $gameId)
            : Game::query()->playable()->where('routePath', $gameId)->first();

        if ($game === null) {
            return response()->json(['error' => 'Game not found'], 404);
        }

        $config = match ($engineType) {
            'matching' => $game->matching_config,
            'emotions' => $game->emotions_config,
            'voice' => $game->voice_config,
            'gameplay' => $game->gameplay,
            default => null,
        };

        return response()->json([
            'type' => 'game_engine',
            'title' => $game->name,
            'child_name' => $request->user()?->userProfile()->value('child_name'),
            'is_kid_mode' => true,
            'children' => [
                [
                    'type' => 'game_engine',
                    'properties' => [
                        'game_id' => $game->id,
                        'name' => $game->name,
                        'engine' => $engineType,
                        'routePath' => $game->routePath,
                        'imagePath' => $game->thumbnail,
                        'description' => $game->description,
                        'level' => $game->level->value,
                        'target_skills' => $game->target_skills,
                        'config' => $config,
                    ],
                    'children' => [],
                ],
            ],
        ]);
    }

    private function landing(): JsonResponse
    {
        return response()->json([
            'type' => 'screen',
            'title' => 'Lifeline Kids',
            'child_name' => null,
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Lifeline Kids', 'transparent' => true],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [24, 16, 24, 16], 'color' => '#FFFFFF'],
                    'children' => [
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => 'Adaptive Learning Through Play',
                                'font_size' => 48,
                                'bold' => true,
                                'color' => '#111827',
                                'text_align' => 'center',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => 'Personalized skill-building games designed for children with autism. Track progress, adapt to their needs, and celebrate every milestone.',
                                'font_size' => 18,
                                'color' => '#6B7280',
                                'text_align' => 'center',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 32],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Start Free Trial',
                                'action' => '/auth/register',
                                'variant' => 'primary',
                                'full_width' => true,
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Sign In',
                                'action' => '/auth/login',
                                'variant' => 'outline',
                                'full_width' => true,
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 48],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => 'How It Works',
                                'font_size' => 24,
                                'bold' => true,
                                'color' => '#111827',
                                'text_align' => 'center',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'column',
                            'properties' => ['spacing' => 20],
                            'children' => [
                                [
                                    'type' => 'card',
                                    'properties' => ['elevation' => 2],
                                    'children' => [
                                        [
                                            'type' => 'text',
                                            'properties' => ['text' => '1. Assess', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                                            'children' => [],
                                        ],
                                        [
                                            'type' => 'text',
                                            'properties' => ['text' => 'Quick onboarding identifies your child\'s current skill levels across multiple domains.', 'font_size' => 14, 'color' => '#6B7280'],
                                            'children' => [],
                                        ],
                                    ],
                                ],
                                [
                                    'type' => 'card',
                                    'properties' => ['elevation' => 2],
                                    'children' => [
                                        [
                                            'type' => 'text',
                                            'properties' => ['text' => '2. Play', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                                            'children' => [],
                                        ],
                                        [
                                            'type' => 'text',
                                            'properties' => ['text' => 'Engaging games adapt to your child\'s performance, targeting the right skills at the right time.', 'font_size' => 14, 'color' => '#6B7280'],
                                            'children' => [],
                                        ],
                                    ],
                                ],
                                [
                                    'type' => 'card',
                                    'properties' => ['elevation' => 2],
                                    'children' => [
                                        [
                                            'type' => 'text',
                                            'properties' => ['text' => '3. Progress', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                                            'children' => [],
                                        ],
                                        [
                                            'type' => 'text',
                                            'properties' => ['text' => 'Detailed insights show skill growth over time with personalized recommendations.', 'font_size' => 14, 'color' => '#6B7280'],
                                            'children' => [],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function authLogin(): JsonResponse
    {
        return response()->json([
            'type' => 'screen',
            'title' => 'Sign In',
            'child_name' => null,
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Sign In', 'show_back' => true],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [24, 16, 24, 16], 'color' => '#FFFFFF'],
                    'children' => [
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Welcome Back', 'font_size' => 32, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 8],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Sign in to continue learning', 'font_size' => 16, 'color' => '#6B7280'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 32],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Email', 'font_size' => 14, 'bold' => true, 'color' => '#374151'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 4],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => 'email@example.com',
                                'font_size' => 16,
                                'color' => '#9CA3AF',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Password', 'font_size' => 14, 'bold' => true, 'color' => '#374151'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 4],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => '••••••••',
                                'font_size' => 16,
                                'color' => '#9CA3AF',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Sign In',
                                'action' => '/login',
                                'variant' => 'primary',
                                'full_width' => true,
                                'method' => 'POST',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'divider',
                            'properties' => ['text' => 'or continue with'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Sign in with Google',
                                'action' => '/auth/google/redirect',
                                'variant' => 'outline',
                                'full_width' => true,
                                'icon' => 'google',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'row',
                            'properties' => ['main_axis_alignment' => 'center'],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => "Don't have an account? ", 'font_size' => 14, 'color' => '#6B7280'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'button',
                                    'properties' => ['text' => 'Register', 'action' => '/auth/register', 'variant' => 'text'],
                                    'children' => [],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function authRegister(): JsonResponse
    {
        return response()->json([
            'type' => 'screen',
            'title' => 'Create Account',
            'child_name' => null,
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Create Account', 'show_back' => true],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [24, 16, 24, 16], 'color' => '#FFFFFF'],
                    'children' => [
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Get Started', 'font_size' => 32, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 8],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Create an account to begin', 'font_size' => 16, 'color' => '#6B7280'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 32],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Full Name', 'font_size' => 14, 'bold' => true, 'color' => '#374151'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 4],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Your full name', 'font_size' => 16, 'color' => '#9CA3AF'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Email', 'font_size' => 14, 'bold' => true, 'color' => '#374151'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 4],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'email@example.com', 'font_size' => 16, 'color' => '#9CA3AF'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Password', 'font_size' => 14, 'bold' => true, 'color' => '#374151'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 4],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'At least 8 characters', 'font_size' => 16, 'color' => '#9CA3AF'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Create Account',
                                'action' => '/register',
                                'variant' => 'primary',
                                'full_width' => true,
                                'method' => 'POST',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'divider',
                            'properties' => ['text' => 'or continue with'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Sign up with Google',
                                'action' => '/auth/google/redirect',
                                'variant' => 'outline',
                                'full_width' => true,
                                'icon' => 'google',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'row',
                            'properties' => ['main_axis_alignment' => 'center'],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Already have an account? ', 'font_size' => 14, 'color' => '#6B7280'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'button',
                                    'properties' => ['text' => 'Sign In', 'action' => '/auth/login', 'variant' => 'text'],
                                    'children' => [],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function dashboard(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $profile = $user->userProfile()->first();
        $childName = $profile->child_name ?? 'Kid';

        $pendingGames = UserGameQueue::query()
            ->where('user_id', $user->id)
            ->with('game:id,name,routePath,imagePath,description,category,engine')
            ->orderBy('position')
            ->get()
            ->filter(fn (UserGameQueue $entry) => $entry->status === GameQueueStatus::Pending)
            ->values()
            ->map(fn (UserGameQueue $entry) => [
                'type' => 'game_card',
                'properties' => [
                    'game_id' => $entry->game_id,
                    'name' => $entry->game?->name,
                    'route_path' => $entry->game?->routePath,
                    'image_path' => $entry->game?->thumbnail,
                    'description' => $entry->game?->description,
                ],
                'children' => [],
            ]);

        $games = Game::query()->playable()->orderBy('category')->orderBy('name')->get();
        $categories = $games
            ->groupBy(fn (Game $g) => $g->category ?? 'Other')
            ->map(fn ($group, string $name) => [
                'name' => $name,
                'count' => $group->count(),
                'image_path' => $group->first(fn (Game $g) => filled($g->thumbnail))?->thumbnail,
            ])
            ->values();

        $allGamesCount = $games->count();

        return response()->json([
            'type' => 'screen',
            'title' => 'Dashboard',
            'child_name' => $childName,
            'is_kid_mode' => true,
            'children' => [
                [
                    'type' => 'kid_top_bar',
                    'properties' => [
                        'child_name' => $childName,
                        'show_notifications' => true,
                    ],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => "Hi {$childName}!",
                                'font_size' => 28,
                                'bold' => true,
                                'color' => '#111827',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 8],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => "Let's play and learn!",
                                'font_size' => 16,
                                'color' => '#6B7280',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Your Games', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'game_carousel',
                            'properties' => [
                                'games' => $pendingGames->isEmpty()
                                    ? $games->take(6)->map(fn (Game $g) => [
                                        'game_id' => $g->id,
                                        'name' => $g->name,
                                        'route_path' => $g->routePath,
                                        'image_path' => $g->thumbnail,
                                        'description' => $g->description,
                                    ])->values()
                                    : $pendingGames->map(fn ($g) => $g['properties']),
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'row',
                            'properties' => ['spacing' => 12],
                            'children' => [
                                [
                                    'type' => 'action_card',
                                    'properties' => [
                                        'title' => 'All Games',
                                        'subtitle' => "{$allGamesCount} games available",
                                        'icon' => 'games',
                                        'action' => '/games',
                                        'color' => '#6366F1',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'action_card',
                                    'properties' => [
                                        'title' => 'Results',
                                        'subtitle' => 'View progress',
                                        'icon' => 'bar_chart',
                                        'action' => '/games/results',
                                        'color' => '#10B981',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Categories', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'category_tabs',
                            'properties' => [
                                'categories' => $categories->all(),
                            ],
                            'children' => [],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function games(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $games = Game::query()
            ->playable()
            ->with('publishedVersion')
            ->orderBy('category')
            ->orderBy('name')
            ->get();

        $categories = $games
            ->groupBy(fn (Game $g) => $g->category ?? 'Other')
            ->keys()
            ->map(fn (string $name) => ['name' => $name])
            ->values();

        $gameCards = $games->map(fn (Game $game) => [
            'type' => 'game_card',
            'properties' => [
                'game_id' => $game->id,
                'name' => $game->name,
                'description' => $game->description,
                'category' => $game->category,
                'route_path' => $game->routePath,
                'image_path' => $game->thumbnail,
                'engine' => $game->engine->value,
                'level' => $game->level->value,
            ],
            'children' => [],
        ]);

        return response()->json([
            'type' => 'screen',
            'title' => 'Games',
            'child_name' => $user->userProfile()->value('child_name'),
            'is_kid_mode' => true,
            'children' => [
                [
                    'type' => 'kid_top_bar',
                    'properties' => [
                        'child_name' => $user->userProfile()->value('child_name'),
                        'show_back' => true,
                    ],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'All Games', 'font_size' => 28, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'category_tabs',
                            'properties' => [
                                'categories' => $categories->all(),
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 16],
                            'children' => [],
                        ],
                        [
                            'type' => 'grid',
                            'properties' => ['cross_axis_count' => 2, 'child_aspect_ratio' => 0.8, 'spacing' => 12],
                            'children' => $gameCards->all(),
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function gamesResults(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $profile = $user->userProfile()->first();
        $childName = $profile->child_name ?? 'Kid';

        $scores = Score::query()
            ->where('user_id', $user->id)
            ->with('skill')
            ->get();

        $skills = Skill::query()->where('is_active', true)->orderBy('name')->get();

        $skillBars = $skills->map(function (Skill $skill) use ($scores) {
            $score = $scores->firstWhere('skill_id', $skill->id);
            $scoreValue = $score ? $score->score : 0;

            return [
                'type' => 'skill_bar',
                'properties' => [
                    'skill_id' => $skill->id,
                    'skill_name' => $skill->name,
                    'description' => $skill->description,
                    'score' => $scoreValue,
                    'max_score' => 100,
                ],
                'children' => [],
            ];
        });

        $overallScore = $scores->isNotEmpty()
            ? (int) round($scores->avg('score'))
            : 0;

        return response()->json([
            'type' => 'screen',
            'title' => 'Results',
            'child_name' => $childName,
            'is_kid_mode' => true,
            'children' => [
                [
                    'type' => 'kid_top_bar',
                    'properties' => [
                        'child_name' => $childName,
                        'show_back' => true,
                    ],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'card',
                            'properties' => ['color' => '#6366F1', 'padding' => 24],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => "{$childName}'s Progress",
                                        'font_size' => 20,
                                        'bold' => true,
                                        'color' => '#FFFFFF',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 16],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'circular_progress',
                                    'properties' => [
                                        'value' => $overallScore,
                                        'max_value' => 100,
                                        'size' => 80,
                                        'stroke_width' => 8,
                                        'color' => '#FFFFFF',
                                        'track_color' => 'rgba(255,255,255,0.3)',
                                        'label' => "{$overallScore}%",
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => 'Overall Score',
                                        'font_size' => 14,
                                        'color' => 'rgba(255,255,255,0.8)',
                                        'text_align' => 'center',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Skills Breakdown', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'column',
                            'properties' => ['spacing' => 12],
                            'children' => $skillBars->all(),
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function parents(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $progressData = $this->playerProgressService->forUser($user);
        $childName = $progressData['child_name'] ?? 'Child';

        $skillBars = collect($progressData['current_skills'])->map(fn (array $skill) => [
            'type' => 'skill_bar',
            'properties' => [
                'skill_id' => $skill['skill_id'],
                'skill_name' => $skill['skill_name'],
                'description' => $skill['description'],
                'score' => $skill['score'],
                'max_score' => 100,
                'baseline_score' => $skill['baseline_score'],
                'change_from_baseline' => $skill['change_from_baseline'],
                'status' => $skill['status'],
            ],
            'children' => [],
        ]);

        $recommendedGameCards = collect($progressData['recommended_games'])->map(fn (array $game) => [
            'type' => 'game_card',
            'properties' => [
                'game_id' => $game['id'],
                'name' => $game['name'],
                'route_path' => $game['route_path'],
                'description' => $game['description'],
            ],
            'children' => [],
        ]);

        $summary = $progressData['summary'];

        return response()->json([
            'type' => 'screen',
            'title' => 'Parent Dashboard',
            'child_name' => $childName,
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Progress Dashboard'],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'card',
                            'properties' => ['color' => '#6366F1', 'padding' => 24],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $childName,
                                        'font_size' => 28,
                                        'bold' => true,
                                        'color' => '#FFFFFF',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 16],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => 'Overall Score: '.$summary['total_points_gained'].' points gained',
                                        'font_size' => 16,
                                        'color' => 'rgba(255,255,255,0.9)',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'row',
                                    'properties' => ['spacing' => 16],
                                    'children' => [
                                        [
                                            'type' => 'column',
                                            'properties' => [],
                                            'children' => [
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => (string) $summary['skills_improving'],
                                                        'font_size' => 24,
                                                        'bold' => true,
                                                        'color' => '#FFFFFF',
                                                    ],
                                                    'children' => [],
                                                ],
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => 'Improving',
                                                        'font_size' => 12,
                                                        'color' => 'rgba(255,255,255,0.8)',
                                                    ],
                                                    'children' => [],
                                                ],
                                            ],
                                        ],
                                        [
                                            'type' => 'column',
                                            'properties' => [],
                                            'children' => [
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => (string) $summary['games_played'],
                                                        'font_size' => 24,
                                                        'bold' => true,
                                                        'color' => '#FFFFFF',
                                                    ],
                                                    'children' => [],
                                                ],
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => 'Games Played',
                                                        'font_size' => 12,
                                                        'color' => 'rgba(255,255,255,0.8)',
                                                    ],
                                                    'children' => [],
                                                ],
                                            ],
                                        ],
                                        [
                                            'type' => 'column',
                                            'properties' => [],
                                            'children' => [
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => $summary['focus_duration_minutes'].'m',
                                                        'font_size' => 24,
                                                        'bold' => true,
                                                        'color' => '#FFFFFF',
                                                    ],
                                                    'children' => [],
                                                ],
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => 'Focus Time',
                                                        'font_size' => 12,
                                                        'color' => 'rgba(255,255,255,0.8)',
                                                    ],
                                                    'children' => [],
                                                ],
                                            ],
                                        ],
                                    ],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Skills', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'column',
                            'properties' => ['spacing' => 12],
                            'children' => $skillBars->all(),
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => ['text' => 'Recommended Games', 'font_size' => 20, 'bold' => true, 'color' => '#111827'],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'grid',
                            'properties' => ['cross_axis_count' => 2, 'child_aspect_ratio' => 0.8, 'spacing' => 12],
                            'children' => $recommendedGameCards->all(),
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function parentsControls(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $controls = $user->parentalControl;
        $windows = $controls?->normalizedScheduleWindows() ?? [];

        return response()->json([
            'type' => 'screen',
            'title' => 'Parental Controls',
            'child_name' => $user->userProfile()->value('child_name'),
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Parental Controls', 'show_back' => true],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => 'Schedule',
                                        'font_size' => 18,
                                        'bold' => true,
                                        'color' => '#111827',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $controls?->schedule_enabled ? 'Enabled' : 'Disabled',
                                        'font_size' => 14,
                                        'color' => $controls?->schedule_enabled ? '#10B981' : '#9CA3AF',
                                    ],
                                    'children' => [],
                                ],
                                ...collect($windows)->map(fn (array $window) => [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => "{$window['start']} - {$window['end']}",
                                        'font_size' => 14,
                                        'color' => '#6B7280',
                                    ],
                                    'children' => [],
                                ])->all(),
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => 'Daily Time Limit',
                                        'font_size' => 18,
                                        'bold' => true,
                                        'color' => '#111827',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $controls?->daily_limit_enabled
                                            ? "{$controls->daily_limit_minutes} minutes per day"
                                            : 'No limit set',
                                        'font_size' => 14,
                                        'color' => '#6B7280',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => 'Timezone',
                                        'font_size' => 18,
                                        'bold' => true,
                                        'color' => '#111827',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $controls->timezone ?? 'Not set',
                                        'font_size' => 14,
                                        'color' => '#6B7280',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function settingsProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        return response()->json([
            'type' => 'screen',
            'title' => 'Profile Settings',
            'child_name' => $user->userProfile()->value('child_name'),
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Profile', 'show_back' => true],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Account Information', 'font_size' => 18, 'bold' => true, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 12],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Name', 'font_size' => 12, 'color' => '#9CA3AF'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => $user->name, 'font_size' => 16, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'divider',
                                    'properties' => [],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Email', 'font_size' => 12, 'color' => '#9CA3AF'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => $user->email, 'font_size' => 16, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'divider',
                                    'properties' => [],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Email Verified', 'font_size' => 12, 'color' => '#9CA3AF'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $user->email_verified_at ? 'Yes' : 'No',
                                        'font_size' => 16,
                                        'color' => $user->email_verified_at ? '#10B981' : '#EF4444',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Child Profile', 'font_size' => 18, 'bold' => true, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 12],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Child Name', 'font_size' => 12, 'color' => '#9CA3AF'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => $user->userProfile()->value('child_name') ?? 'Not set', 'font_size' => 16, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'divider',
                                    'properties' => [],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Age', 'font_size' => 12, 'color' => '#9CA3AF'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $user->userProfile()->value('age') !== null ? (string) $user->userProfile()->value('age') : 'Not set',
                                        'font_size' => 16,
                                        'color' => '#111827',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Edit Profile',
                                'action' => '/settings/profile/edit',
                                'variant' => 'primary',
                                'full_width' => true,
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'button',
                            'properties' => [
                                'text' => 'Security Settings',
                                'action' => '/settings/security',
                                'variant' => 'outline',
                                'full_width' => true,
                            ],
                            'children' => [],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function settingsSecurity(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        return response()->json([
            'type' => 'screen',
            'title' => 'Security Settings',
            'child_name' => $user->userProfile()->value('child_name'),
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Security', 'show_back' => true],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Password', 'font_size' => 18, 'bold' => true, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => '••••••••', 'font_size' => 16, 'color' => '#6B7280'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 12],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'button',
                                    'properties' => ['text' => 'Change Password', 'action' => '/settings/security/password', 'variant' => 'outline', 'full_width' => true],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Two-Factor Authentication', 'font_size' => 18, 'bold' => true, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $user->hasEnabledTwoFactorAuthentication() ? 'Enabled' : 'Not enabled',
                                        'font_size' => 14,
                                        'color' => $user->hasEnabledTwoFactorAuthentication() ? '#10B981' : '#9CA3AF',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 12],
                            'children' => [],
                        ],
                        [
                            'type' => 'card',
                            'properties' => ['padding' => 16],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => ['text' => 'Passkeys', 'font_size' => 18, 'bold' => true, 'color' => '#111827'],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => $user->passkeys()->count().' passkey(s) registered',
                                        'font_size' => 14,
                                        'color' => '#6B7280',
                                    ],
                                    'children' => [],
                                ],
                            ],
                        ],
                    ],
                ],
            ],
        ]);
    }

    private function onboarding(Request $request): JsonResponse
    {
        $user = $request->user();

        if ($user === null) {
            return response()->json(['error' => 'Unauthenticated'], 401);
        }

        $questions = OnboardingQuestion::query()
            ->where('step_id', '>', 0)
            ->with(['choices' => fn ($q) => $q->orderBy('order')])
            ->orderBy('step_id')
            ->orderBy('order')
            ->get()
            ->groupBy('step_id');

        $steps = $questions->map(function ($qGroup, $stepId): array {
            return [
                'step_id' => (int) $stepId,
                'questions' => $qGroup->map(function (OnboardingQuestion $q): array {
                    return [
                        'id' => $q->id,
                        'question' => $q->question,
                        'type' => $q->type->value,
                        'is_required' => $q->is_required,
                        'placeholder' => $q->placeholder,
                        'profile_key' => $q->profile_key,
                        'choices' => $q->choices->map(function (OnboardingQuestionChoice $choice): array {
                            return [
                                'id' => $choice->id,
                                'label' => $choice->label,
                                'value' => $choice->value,
                            ];
                        })->values()->all(),
                    ];
                })->values()->all(),
            ];
        })->values();

        return response()->json([
            'type' => 'screen',
            'title' => 'Onboarding',
            'child_name' => null,
            'is_kid_mode' => false,
            'children' => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Welcome!'],
                    'children' => [],
                ],
                [
                    'type' => 'container',
                    'properties' => ['padding' => [16, 16, 16, 16]],
                    'children' => [
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => "Let's Get to Know Your Child",
                                'font_size' => 28,
                                'bold' => true,
                                'color' => '#111827',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 8],
                            'children' => [],
                        ],
                        [
                            'type' => 'text',
                            'properties' => [
                                'text' => 'Answer a few questions to help us personalize the experience.',
                                'font_size' => 16,
                                'color' => '#6B7280',
                            ],
                            'children' => [],
                        ],
                        [
                            'type' => 'spacer',
                            'properties' => ['height' => 24],
                            'children' => [],
                        ],
                        ...$steps->map(fn (array $step) => [
                            'type' => 'card',
                            'properties' => ['padding' => 16, 'margin_bottom' => 12],
                            'children' => [
                                [
                                    'type' => 'text',
                                    'properties' => [
                                        'text' => "Step {$step['step_id']}",
                                        'font_size' => 14,
                                        'bold' => true,
                                        'color' => '#6366F1',
                                    ],
                                    'children' => [],
                                ],
                                [
                                    'type' => 'spacer',
                                    'properties' => ['height' => 8],
                                    'children' => [],
                                ],
                                ...array_map(fn (array $q) => [
                                    'type' => 'column',
                                    'properties' => ['spacing' => 8],
                                    'children' => [
                                        [
                                            'type' => 'text',
                                            'properties' => [
                                                'text' => $q['question'].($q['is_required'] ? ' *' : ''),
                                                'font_size' => 16,
                                                'bold' => true,
                                                'color' => '#111827',
                                            ],
                                            'children' => [],
                                        ],
                                        ...match ($q['type']) {
                                            'single_choice', 'multi_choice' => array_map(fn (array $choice) => [
                                                'type' => 'card',
                                                'properties' => ['padding' => 12, 'color' => '#F3F4F6'],
                                                'children' => [
                                                    [
                                                        'type' => 'text',
                                                        'properties' => [
                                                            'text' => $choice['label'],
                                                            'font_size' => 14,
                                                            'color' => '#374151',
                                                        ],
                                                        'children' => [],
                                                    ],
                                                ],
                                            ], $q['choices']),
                                            default => [
                                                [
                                                    'type' => 'text',
                                                    'properties' => [
                                                        'text' => $q['placeholder'] ?? 'Enter your answer',
                                                        'font_size' => 16,
                                                        'color' => '#9CA3AF',
                                                    ],
                                                    'children' => [],
                                                ],
                                            ],
                                        },
                                        [
                                            'type' => 'divider',
                                            'properties' => [],
                                            'children' => [],
                                        ],
                                    ],
                                ], $step['questions']),
                            ],
                        ])->all(),
                    ],
                ],
            ],
        ]);
    }
}
