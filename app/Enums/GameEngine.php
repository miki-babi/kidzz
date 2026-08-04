<?php

namespace App\Enums;

enum GameEngine: string
{
    case React = 'react';
    case Matching = 'matching';
    case Emotions = 'emotions';
    case Shading = 'shading';
    case Tracing = 'tracing';

    public function label(): string
    {
        return match ($this) {
            self::React => 'React component',
            self::Matching => 'Matching shell',
            self::Emotions => 'Emotions shell',
            self::Shading => 'Shading',
            self::Tracing => 'Tracing',
        };
    }
}
