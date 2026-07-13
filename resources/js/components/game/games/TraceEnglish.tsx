import { TraceLetters } from '@/components/game/games/TraceLetters';
import { LATIN_TRACE_GLYPHS } from '@/data/glyphs/trace-glyphs';

export function TraceEnglish() {
    return (
        <TraceLetters
            gameId="trace-english"
            skill="language"
            instruction="Trace the letter"
            glyphs={LATIN_TRACE_GLYPHS}
            hint="Follow the green dots in order. Finish one stroke before starting the next."
        />
    );
}
