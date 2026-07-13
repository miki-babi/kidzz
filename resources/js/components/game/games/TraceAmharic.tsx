import { TraceLetters } from '@/components/game/games/TraceLetters';
import { AMHARIC_TRACE_GLYPHS } from '@/data/glyphs/trace-glyphs';

export function TraceAmharic() {
    return (
        <TraceLetters
            gameId="trace-amharic"
            skill="language"
            instruction="Trace the letter"
            glyphs={AMHARIC_TRACE_GLYPHS}
            hint="Follow the green dots in order. Finish one stroke before starting the next."
        />
    );
}
