<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateAppAudioRequest;
use App\Models\AppAudioSetting;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AppAudioController extends Controller
{
    public function edit(): Response
    {
        $record = AppAudioSetting::current();

        return Inertia::render('admin/app-audio', [
            'audio' => [
                'background_music' => $record->background_music,
                'encouragement_correct' => $record->encouragement_correct ?? [],
                'encouragement_wrong' => $record->encouragement_wrong ?? [],
            ],
        ]);
    }

    public function update(UpdateAppAudioRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $record = AppAudioSetting::current();
        $record->fill([
            'background_music' => $validated['background_music'] ?? null,
            'encouragement_correct' => $this->normalizeClips($validated['encouragement_correct'] ?? []),
            'encouragement_wrong' => $this->normalizeClips($validated['encouragement_wrong'] ?? []),
        ]);
        $record->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'App audio saved.']);

        return redirect()->route('admin.app-audio.edit');
    }

    /**
     * @param  list<mixed>|mixed  $clips
     * @return list<array{key: string, en: string|null, am: string|null}>
     */
    private function normalizeClips(mixed $clips): array
    {
        if (! is_array($clips)) {
            return [];
        }

        $normalized = [];

        foreach ($clips as $clip) {
            if (! is_array($clip)) {
                continue;
            }

            $key = trim((string) ($clip['key'] ?? ''));

            if ($key === '') {
                continue;
            }

            $normalized[] = [
                'key' => $key,
                'en' => $this->normalizePath($clip['en'] ?? null),
                'am' => $this->normalizePath($clip['am'] ?? null),
            ];
        }

        return $normalized;
    }

    private function normalizePath(mixed $path): ?string
    {
        if (! is_string($path) || $path === '') {
            return null;
        }

        return $path;
    }
}
