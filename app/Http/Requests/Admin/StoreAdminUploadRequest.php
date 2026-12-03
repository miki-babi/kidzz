<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAdminUploadRequest extends FormRequest
{
    /**
     * @var array<string, array{directory: string, mimetypes: list<string>, max: int}>
     */
    public const TYPES = [
        'game-thumbnail' => [
            'directory' => 'games/thumbnails',
            'mimetypes' => ['image/png', 'image/jpeg', 'image/webp'],
            'max' => 5120,
        ],
        'matching-asset' => [
            'directory' => 'games/matching',
            'mimetypes' => ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'],
            'max' => 5120,
        ],
        'emotion-asset' => [
            'directory' => 'games/emotions',
            'mimetypes' => ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime'],
            'max' => 20480,
        ],
        'story-illustration' => [
            'directory' => 'games/story',
            'mimetypes' => ['image/png', 'image/jpeg', 'image/webp'],
            'max' => 5120,
        ],
        'speech-image' => [
            'directory' => 'games/speech',
            'mimetypes' => ['image/png', 'image/jpeg', 'image/webp'],
            'max' => 5120,
        ],
        // MP3 only — the mobile app's audio engine (flutter_soloud) cannot
        // decode m4a/aac/webm, so MP3 is the single guaranteed-safe format.
        'voice' => [
            'directory' => 'games/voice',
            'mimetypes' => ['audio/mpeg', 'audio/mp3'],
            'max' => 10240,
        ],
        'bgm' => [
            'directory' => 'audio/bgm',
            'mimetypes' => ['audio/mpeg', 'audio/mp3'],
            'max' => 10240,
        ],
        'encouragement' => [
            'directory' => 'audio/encouragement',
            'mimetypes' => ['audio/mpeg', 'audio/mp3'],
            'max' => 10240,
        ],
    ];

    public function authorize(): bool
    {
        return $this->user()?->isAdmin() === true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $type = (string) $this->input('type', '');
        $mimetypes = self::TYPES[$type]['mimetypes'] ?? ['image/png'];
        $max = self::TYPES[$type]['max'] ?? 5120;

        return [
            'type' => ['required', 'string', Rule::in(array_keys(self::TYPES))],
            'file' => [
                'required',
                'file',
                'mimetypes:'.implode(',', $mimetypes),
                'max:'.$max,
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $audioTypes = ['voice', 'bgm', 'encouragement'];

        if (in_array((string) $this->input('type'), $audioTypes, true)) {
            return [
                'file.mimetypes' => 'Only MP3 audio is supported — the mobile app cannot decode other formats.',
            ];
        }

        return [];
    }

    /**
     * @return array{directory: string, mimetypes: list<string>, max: int}
     */
    public function typeConfig(): array
    {
        return self::TYPES[(string) $this->input('type')] ?? self::TYPES['game-thumbnail'];
    }
}
