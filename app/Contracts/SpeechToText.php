<?php

namespace App\Contracts;

interface SpeechToText
{
    public function transcribe(string $path, string $language): string;
}
