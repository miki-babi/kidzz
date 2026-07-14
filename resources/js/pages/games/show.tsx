import type { ComponentType, JSX } from 'react';
import { GamePlayProvider } from '@/components/game/game-play-context';
import type { GamePlayData } from '@/components/game/game-play-context';
import { CauseEffect } from '@/components/game/games/CauseEffect';
import { Dressing } from '@/components/game/games/Dressing';
import { DynamicEmotionsGame } from '@/components/game/games/DynamicEmotionsGame';
import { DynamicMatchingGame } from '@/components/game/games/DynamicMatchingGame';
import { Emotions } from '@/components/game/games/Emotions';
import { HandWashing } from '@/components/game/games/HandWashing';
import { Memory } from '@/components/game/games/Memory';
import { Patterns } from '@/components/game/games/Patterns';
import { Sequencing } from '@/components/game/games/Sequencing';
import { Sorting } from '@/components/game/games/Sorting';
import { TapStar } from '@/components/game/games/TapStar';
import { TraceAmharic } from '@/components/game/games/TraceAmharic';
import { TraceEnglish } from '@/components/game/games/TraceEnglish';

const GAME_COMPONENTS: Record<string, ComponentType> = {
    'tap-star': TapStar,
    sorting: Sorting,
    patterns: Patterns,
    memory: Memory,
    sequencing: Sequencing,
    'cause-effect': CauseEffect,
    emotions: Emotions,
    handwashing: HandWashing,
    dressing: Dressing,
    'trace-english': TraceEnglish,
    'trace-amharic': TraceAmharic,
};

export default function GameShow({
    game,
}: {
    game: GamePlayData;
}): JSX.Element {
    if (game.engine === 'matching') {
        return (
            <GamePlayProvider game={game}>
                <DynamicMatchingGame />
            </GamePlayProvider>
        );
    }

    if (game.engine === 'emotions') {
        return (
            <GamePlayProvider game={game}>
                <DynamicEmotionsGame />
            </GamePlayProvider>
        );
    }

    const Component = GAME_COMPONENTS[game.routePath];

    if (!Component) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
                <div className="text-center">
                    <h1 className="text-2xl font-bold sm:text-4xl">
                        Game Not Found
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        The game "{game.name}" has no component registered.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <GamePlayProvider game={game}>
            <Component />
        </GamePlayProvider>
    );
}
