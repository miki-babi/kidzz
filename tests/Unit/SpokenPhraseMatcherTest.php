<?php

namespace Tests\Unit;

use App\Support\SpokenPhraseMatcher;
use Tests\TestCase;

class SpokenPhraseMatcherTest extends TestCase
{
    private SpokenPhraseMatcher $matcher;

    protected function setUp(): void
    {
        parent::setUp();

        $this->matcher = new SpokenPhraseMatcher;
    }

    public function test_exact_phrases_match(): void
    {
        $this->assertTrue($this->matcher->matches('hello', 'hello'));
    }

    public function test_case_punctuation_and_whitespace_are_ignored(): void
    {
        $this->assertTrue($this->matcher->matches('  Hello,   World! ', 'hello world'));
    }

    public function test_amharic_phrases_match(): void
    {
        $this->assertTrue($this->matcher->matches('ሰላም።', 'ሰላም'));
    }

    public function test_similar_phrases_match_above_threshold(): void
    {
        $this->assertTrue($this->matcher->matches('helo', 'hello', 80));
    }

    public function test_unrelated_phrases_do_not_match(): void
    {
        $this->assertFalse($this->matcher->matches('goodbye', 'hello', 80));
    }

    public function test_empty_heard_text_does_not_match(): void
    {
        $this->assertFalse($this->matcher->matches('   ', 'hello'));
    }

    public function test_intended_phrase_inside_extra_speech_matches(): void
    {
        $this->assertTrue($this->matcher->matches('ወተር ውሃ', 'ውሃ'));
        $this->assertTrue($this->matcher->matches('um apple please', 'apple'));
    }

    public function test_unrelated_amharic_speech_does_not_match(): void
    {
        $this->assertFalse($this->matcher->matches('ኢን', 'ውሃ', 80));
    }

    public function test_intended_word_inside_a_longer_word_does_not_match(): void
    {
        $this->assertFalse($this->matcher->matches('category', 'cat'));
    }

    public function test_similar_token_inside_extra_speech_matches(): void
    {
        $this->assertTrue($this->matcher->matches('ሀ ውሀ ፈልጎ ው', 'ውሃ', 80));
    }
}
