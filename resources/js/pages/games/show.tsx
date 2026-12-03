import type { JSX } from 'react';
import { GamePlayProvider } from '@/components/game/game-play-context';
import type { GamePlayData } from '@/components/game/game-play-context';
import { DynamicEmotionsGame } from '@/components/game/games/DynamicEmotionsGame';
import { DynamicMatchingGame } from '@/components/game/games/DynamicMatchingGame';
import { DynamicShadingGame } from '@/components/game/games/DynamicShadingGame';
import { DynamicStoryGame } from '@/components/game/games/DynamicStoryGame';
import { DynamicTracingGame } from '@/components/game/games/DynamicTracingGame';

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

    if (game.engine === 'shading') {
        return (
            <GamePlayProvider game={game}>
                <DynamicShadingGame />
            </GamePlayProvider>
        );
    }

    if (game.engine === 'tracing') {
        return (
            <GamePlayProvider game={game}>
                <DynamicTracingGame />
            </GamePlayProvider>
        );
    }

    if (game.engine === 'story') {
        return (
            <GamePlayProvider game={game}>
                <DynamicStoryGame />
            </GamePlayProvider>
        );
    }

    return (
        <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
            <div className="text-center">
                <h1 className="text-2xl font-bold sm:text-4xl">
                    Game Not Found
                </h1>
                <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                    The game "{game.name}" is not available in the web player.
                </p>
            </div>
        </div>
    );
}
