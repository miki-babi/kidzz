import type { ComponentType, JSX } from 'react';
import { GamePlayProvider } from '@/components/game/game-play-context';
import type { GamePlayData } from '@/components/game/game-play-context';
import { CauseEffect } from '@/components/game/games/CauseEffect';
import { DynamicEmotionsGame } from '@/components/game/games/DynamicEmotionsGame';
import { DynamicMatchingGame } from '@/components/game/games/DynamicMatchingGame';
import { DynamicShadingGame } from '@/components/game/games/DynamicShadingGame';
import { DynamicStoryGame } from '@/components/game/games/DynamicStoryGame';
import { DynamicTracingGame } from '@/components/game/games/DynamicTracingGame';

const GAME_COMPONENTS: Record<string, ComponentType> = {
    'cause-effect': CauseEffect,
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
