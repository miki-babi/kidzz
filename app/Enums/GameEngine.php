<?php

namespace App\Enums;

enum GameEngine: string
{
    case React = 'react';
    case Matching = 'matching';

    public function label(): string
    {
        return match ($this) {
            self::React => 'React component',
            self::Matching => 'Matching shell',
        };
    }
}
