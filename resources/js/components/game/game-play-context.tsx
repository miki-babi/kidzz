import { createContext, useContext, type ReactNode } from 'react';

export interface GamePlayData {
    id: number;
    routePath: string;
    name: string;
    hints: unknown[];
    has_hints: boolean;
    hint_used: boolean;
}

const GamePlayContext = createContext<GamePlayData | null>(null);

export function GamePlayProvider({
    game,
    children,
}: {
    game: GamePlayData;
    children: ReactNode;
}) {
    return (
        <GamePlayContext.Provider value={game}>
            {children}
        </GamePlayContext.Provider>
    );
}

export function useGamePlay(): GamePlayData {
    const context = useContext(GamePlayContext);

    if (context === null) {
        throw new Error('useGamePlay must be used within GamePlayProvider');
    }

    return context;
}

export function useOptionalGamePlay(): GamePlayData | null {
    return useContext(GamePlayContext);
}
