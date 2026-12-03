// Static blueprint of worlds, levels and games.

export type SkillId =
    | 'digital-interaction'
    | 'attention'
    | 'matching'
    | 'communication'
    | 'instruction-following'
    | 'flexibility-regulation'
    | 'sensory-sensitivity';

export interface GameDef {
    id: string;
    title: string;
    emoji: string;
    skill: SkillId;
}

export interface WorldDef {
    id: string;
    title: string;
    emoji: string;
    color: string; // semantic token name fragment
    locked: boolean;
    games: GameDef[];
}

export const WORLDS: WorldDef[] = [
    {
        id: 'foundation',
        title: 'Pre-Game Domains',
        emoji: '🌟',
        color: 'primary',
        locked: false,
        games: [
            {
                id: 'match-colors',
                title: 'Match Colors',
                emoji: '🔴',
                skill: 'matching',
            },
        ],
    },
    {
        id: 'social',
        title: 'Communication',
        emoji: '💛',
        color: 'warning',
        locked: false,
        games: [
            {
                id: 'emotions',
                title: 'Find The Feeling',
                emoji: '🙂',
                skill: 'communication',
            },
        ],
    },
    {
        id: 'digital-interaction',
        title: 'Digital Interaction',
        emoji: '✏️',
        color: 'success',
        locked: false,
        games: [
            {
                id: 'trace-english',
                title: 'Trace Letters',
                emoji: '🔤',
                skill: 'digital-interaction',
            },
            {
                id: 'trace-amharic',
                title: 'Trace Fidel',
                emoji: 'አ',
                skill: 'digital-interaction',
            },
        ],
    },
];

export const ALL_GAMES: GameDef[] = WORLDS.flatMap((w) => w.games);

export function findGame(id: string) {
    return ALL_GAMES.find((g) => g.id === id);
}

export function findWorldOfGame(id: string) {
    return WORLDS.find((w) => w.games.some((g) => g.id === id));
}

export const SKILL_LABELS: Record<SkillId, string> = {
    'digital-interaction': 'Digital Interaction',
    attention: 'Attention',
    matching: 'Cognitive / Matching',
    communication: 'Communication',
    'instruction-following': 'Instruction Following',
    'flexibility-regulation': 'Flexibility / Regulation',
    'sensory-sensitivity': 'Sensory Sensitivity',
};
