<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Game;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SduiController extends Controller
{
    public function gameEngine(Request $request, Game $game, string $engineType): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'type' => "{$game->id}-{$engineType}",
            'title' => $game->name,
            'child_name' => $user->userProfile()->value('child_name'),
            'is_kid_mode' => true,
            'children' => [
                [
                    'type' => 'text',
                    'properties' => ['text' => $game->name, 'font_size' => 22, 'bold' => true],
                ],
                [
                    'type' => 'card',
                    'children' => [
                        ['type' => 'text', 'properties' => ['text' => $game->description ?: 'Tap play to start!', 'font_size' => 15]],
                    ],
                ],
                [
                    'type' => 'button',
                    'properties' => [
                        'text' => 'Play now',
                        'action' => "/games/{$game->routePath}",
                        'full_width' => true,
                    ],
                ],
            ],
        ]);
    }

    public function show(Request $request, string $screen): JsonResponse
    {
        $user = $request->user();
        $childName = $user?->userProfile()->value('child_name');

        $games = Game::query()
            ->playable()
            ->orderBy('name')
            ->get(['id', 'name', 'category', 'routePath', 'thumbnail', 'engine'])
            ->map(fn (Game $game) => [
                'name' => $game->name,
                'category' => $game->category,
                'route_path' => $game->routePath,
                'image' => $game->thumbnail,
                'engine' => $game->engine->value,
            ])
            ->values()
            ->all();

        $categories = collect($games)->pluck('category')->unique()->values()->all();

        $screen = strtolower($screen);

        $children = match (true) {
            str_contains($screen, 'engine') => [],
            str_contains($screen, 'dashboard') => [
                $this->kidTopBar(),
                [
                    'type' => 'text',
                    'properties' => ['text' => $childName ? "Hi {$childName}!" : 'Welcome back!', 'font_size' => 26, 'bold' => true],
                ],
                [
                    'type' => 'text',
                    'properties' => ['text' => "Let's play and learn together.", 'font_size' => 15],
                ],
                $this->gameCarousel($games),
                $this->categoryTabs($categories),
            ],
            str_contains($screen, 'parent') => [
                [
                    'type' => 'app_bar',
                    'properties' => ['title' => 'Parent Hub'],
                ],
                [
                    'type' => 'card',
                    'children' => [
                        ['type' => 'text', 'properties' => ['text' => 'Your child account is ready.', 'font_size' => 16, 'bold' => true]],
                        ['type' => 'text', 'properties' => ['text' => 'Track progress and set play limits from the parent dashboard.', 'font_size' => 14]],
                        ['type' => 'skill_bar', 'properties' => ['label' => 'Getting started', 'score' => 40]],
                    ],
                ],
                [
                    'type' => 'button',
                    'properties' => ['text' => 'Open parental controls', 'action' => '/parents/controls', 'full_width' => true],
                ],
            ],
            default => $this->defaultScreen($screen, $childName, $games),
        };

        return response()->json([
            'type' => $screen,
            'title' => 'Lifeline Kids',
            'child_name' => $childName,
            'is_kid_mode' => str_contains($screen, 'parent') === false,
            'children' => $children,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function kidTopBar(): array
    {
        return [
            'type' => 'kid_top_bar',
            'properties' => [],
        ];
    }

    /**
     * @param  array<int, array{name: string, category: string|null, route_path: string, image: string|null, engine: string}>  $games
     * @return array<string, mixed>
     */
    private function gameCarousel(array $games): array
    {
        return [
            'type' => 'game_carousel',
            'properties' => ['games' => $games],
        ];
    }

    /**
     * @param  array<int, mixed>  $categories
     * @return array<string, mixed>
     */
    private function categoryTabs(array $categories): array
    {
        return [
            'type' => 'category_tabs',
            'properties' => ['categories' => $categories],
        ];
    }

    /**
     * @param  array<int, array{name: string, category: string|null, route_path: string, image: string|null, engine: string}>  $games
     * @return array<int, mixed>
     */
    private function defaultScreen(string $screen, ?string $childName, array $games): array
    {
        return [
            [
                'type' => 'app_bar',
                'properties' => ['title' => ucfirst($screen)],
            ],
            [
                'type' => 'text',
                'properties' => ['text' => str_contains($screen, 'parent') && $childName
                    ? "Hi, you're viewing {$childName}'s account."
                    : 'Everything is ready to go!', 'font_size' => 18],
            ],
            $this->gameCarousel($games),
        ];
    }
}
