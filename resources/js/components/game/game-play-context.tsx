import {
    createContext,
    useContext,
    useState,
    type Dispatch,
    type ReactNode,
    type SetStateAction,
} from 'react';

export interface GamePlayData {
    id: number;
    routePath: string;
    name: string;
    hints: unknown[];
    has_hints: boolean;
    hint_used: boolean;
}

interface GameCompletionContextValue {
    nextGameRoute: string | null;
    queueResolved: boolean;
    setNextGameRoute: Dispatch<SetStateAction<string | null>>;
    setQueueResolved: Dispatch<SetStateAction<boolean>>;
}

const GamePlayContext = createContext<GamePlayData | null>(null);
const GameCompletionContext = createContext<GameCompletionContextValue | null>(
    null,
);

export function GamePlayProvider({
    game,
    children,
}: {
    game: GamePlayData;
    children: ReactNode;
}) {
    const [nextGameRoute, setNextGameRoute] = useState<string | null>(null);
    const [queueResolved, setQueueResolved] = useState(false);

    return (
        <GamePlayContext.Provider value={game}>
            <GameCompletionContext.Provider
                value={{
                    nextGameRoute,
                    queueResolved,
                    setNextGameRoute,
                    setQueueResolved,
                }}
            >
                {children}
            </GameCompletionContext.Provider>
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

export function useGameCompletionState(): GameCompletionContextValue {
    const context = useContext(GameCompletionContext);

    if (context === null) {
        throw new Error(
            'useGameCompletionState must be used within GamePlayProvider',
        );
    }

    return context;
}
