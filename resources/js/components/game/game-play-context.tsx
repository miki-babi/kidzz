import { createContext, useContext, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { ShadingDefinition } from '@/types/shading';
import type { TracingPlayConfig } from '@/types/tracing';

export type GameEngine =
    | 'react'
    | 'matching'
    | 'emotions'
    | 'shading'
    | 'tracing'
    | 'story'
    | 'speech';

export type LocalizedAudio = {
    en: string | null;
    am: string | null;
};

export interface GameVoicePayload {
    instruction: LocalizedAudio;
    success: LocalizedAudio;
    prompts: Record<string, LocalizedAudio>;
}

export interface MatchingPlayFace {
    label: string;
    type: 'image' | 'color' | string;
    color: string | null;
    asset_url: string | null;
}

export interface MatchingPlayChoice extends MatchingPlayFace {
    key: string;
}

export interface MatchingPlayRound {
    center: MatchingPlayFace;
    choices: MatchingPlayChoice[];
    correct_key: string;
    voice?: LocalizedAudio | null;
}

export interface MatchingPlayConfig {
    instruction: string;
    skill: string;
    rounds: MatchingPlayRound[];
}

export interface EmotionsPlayChoice {
    key: string;
    label: string;
    asset_url: string | null;
    media_type: 'image' | 'video';
}

export interface EmotionsPlayRound {
    instruction: string;
    choices: EmotionsPlayChoice[];
    correct_key: string;
    voice?: LocalizedAudio | null;
}

export interface EmotionsPlayConfig {
    instruction: string;
    skill: string;
    rounds: EmotionsPlayRound[];
}

export type LocalizedText = {
    en: string;
    am: string;
};

export interface StoryPlayPage {
    illustration_url: string | null;
    text: LocalizedText;
    voice: LocalizedAudio;
}

export interface StoryPlayConfig {
    pages: StoryPlayPage[];
}

export interface SpeechPlayRound {
    label: string;
    intended_text: string;
    language: string;
    image_url: string | null;
    voice: LocalizedAudio;
}

export interface SpeechPlayConfig {
    instruction: string;
    skill: string;
    rounds: SpeechPlayRound[];
}

export interface GamePlayData {
    id: number;
    routePath: string;
    name: string;
    engine?: GameEngine;
    hints: unknown[];
    has_hints: boolean;
    hint_used: boolean;
    matching?: MatchingPlayConfig | null;
    emotions?: EmotionsPlayConfig | null;
    shading?: ShadingDefinition | null;
    tracing?: TracingPlayConfig | null;
    story?: StoryPlayConfig | null;
    speech?: SpeechPlayConfig | null;
    voice?: GameVoicePayload | null;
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
