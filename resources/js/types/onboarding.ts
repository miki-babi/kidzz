export type OnboardingQuestionType =
    | 'single_choice'
    | 'multi_choice'
    | 'text'
    | 'number';

export interface OnboardingChoice {
    id: number;
    label: string;
    value: string;
    isProvisional: boolean;
}

export interface OnboardingVisibilityRule {
    depends_on_profile_key: string;
    hide_when_choice_values: string[];
    auto_apply?: {
        profile_key: string;
        score: number;
        confidence: string;
    };
}

export interface OnboardingQuestion {
    id: number;
    title: string | null;
    question: string;
    type: OnboardingQuestionType;
    domain: string | null;
    isRequired: boolean;
    order: number;
    placeholder: string | null;
    defaultChoiceId: number | null;
    profileKey: string | null;
    visibilityRule: OnboardingVisibilityRule | null;
    affectsScoring: boolean;
    choices: OnboardingChoice[];
}

export interface OnboardingStep {
    stepId: number;
    questions: OnboardingQuestion[];
}

export interface QuestionAnswer {
    choiceId?: number;
    choiceIds?: number[];
    value?: string;
}

export type OnboardingAnswers = Record<number, QuestionAnswer>;
