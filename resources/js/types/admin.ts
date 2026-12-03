export type UploadType =
    | 'game-thumbnail'
    | 'matching-asset'
    | 'emotion-asset'
    | 'story-illustration'
    | 'speech-image'
    | 'voice'
    | 'bgm'
    | 'encouragement';

export type AdminSkill = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    category: string;
    max_score: number;
    is_active: boolean;
    is_scored: boolean;
};

export type RoundVoice = {
    en: string | null;
    am: string | null;
};

export type MatchingFace = {
    label: string;
    type: 'image' | 'color';
    asset: string | null;
    color: string | null;
};

export type MatchingChoice = MatchingFace & {
    key: string;
};

export type MatchingRound = {
    center: MatchingFace;
    choices: MatchingChoice[];
    correct_key: string | null;
    voice: RoundVoice;
};

export type MatchingConfig = {
    instruction: string;
    skill: string;
    rounds: MatchingRound[];
};

export type EmotionChoice = {
    key: string;
    label: string;
    media_type: 'image' | 'video';
    asset: string | null;
};

export type EmotionRound = {
    instruction: string;
    choices: EmotionChoice[];
    correct_key: string | null;
    voice: RoundVoice;
};

export type EmotionsConfig = {
    instruction: string;
    skill: string;
    rounds: EmotionRound[];
};

export type StoryPage = {
    illustration: string | null;
    text: { en: string; am: string };
    voice: RoundVoice;
};

export type StoryConfig = {
    pages: StoryPage[];
};

export type SpeechRound = {
    label: string;
    intended_text: string;
    language: string;
    image: string | null;
    voice: RoundVoice;
};

export type SpeechConfig = {
    instruction: string;
    skill: string;
    rounds: SpeechRound[];
};

export type TargetSkillEntry = {
    skill_id: number | null;
    score_range: string;
};

export type SkillAwardEntry = {
    skill_id: number | null;
    award: number | null;
};

export type SkillRegressionEntry = {
    skill_id: number | null;
    regression: number | null;
};

export type KeyValueEntry = {
    key: string;
    value: string;
};

export type GameEngineValue =
    | 'matching'
    | 'emotions'
    | 'shading'
    | 'tracing'
    | 'story'
    | 'speech';

export type GameStatusValue = 'active' | 'draft' | 'inactive';

export type AdminGame = {
    id: number;
    name: string;
    description: string | null;
    category: string | null;
    routePath: string;
    engine: GameEngineValue;
    available_on_web: boolean;
    available_on_mobile: boolean;
    imagePath: string | null;
    thumbnail: string | null;
    status: GameStatusValue;
    level: number;
    min_age: number | null;
    max_age: number | null;
    target_skills: TargetSkillEntry[] | null;
    skill_awards: SkillAwardEntry[] | null;
    hints: string[] | null;
    hint_penalty_threshold: number | null;
    retry_penalty_threshold: number | null;
    score_regression: number | null;
    skill_regressions: SkillRegressionEntry[] | null;
    learning_objectives: string[] | null;
    sensory_characteristics: KeyValueEntry[] | null;
    gameplay: KeyValueEntry[] | null;
    matching_config: MatchingConfig | null;
    emotions_config: EmotionsConfig | null;
    story_config: StoryConfig | null;
    speech_config: SpeechConfig | null;
    updated_at: string | null;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
};

export type AdminUser = {
    id: number;
    name: string;
    email: string;
};

export type AdminScore = {
    id: number;
    user_id: number;
    skill_id: number;
    score: number;
    created_at: string | null;
    updated_at: string | null;
    user?: AdminUser;
    skill?: Pick<AdminSkill, 'id' | 'name'>;
};
