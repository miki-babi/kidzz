export interface AssessmentSkill {
    skill_id: number;
    skill_name: string;
    score: number;
}

export interface CurrentSkill {
    skill_id: number;
    skill_name: string;
    score: number;
    change_from_baseline: number;
}

export interface TimelineSkillChange {
    skill_id: number;
    skill_name: string;
    event_type: 'award' | 'regression' | 'onboarding';
    score_before: number;
    score_after: number;
    delta: number;
}

export interface OnboardingTimelineEntry {
    type: 'onboarding';
    occurred_at: string | null;
    skills: AssessmentSkill[];
}

export interface GameSessionTimelineEntry {
    type: 'game_session';
    occurred_at: string | null;
    game_id: number;
    game_name: string;
    game_route: string | null;
    session_score: number | null;
    duration: number;
    hint_count: number;
    retry_count: number;
    regression_applied: number;
    total_awarded: number;
    total_regressed: number;
    net_change: number;
    skill_changes: TimelineSkillChange[];
}

export type TimelineEntry =
    | OnboardingTimelineEntry
    | GameSessionTimelineEntry;

export interface SkillGraphPoint {
    occurred_at: string;
    score: number;
    label: string;
    event_type: 'onboarding' | 'award' | 'regression';
    delta: number;
}

export interface SkillGraph {
    skill_id: number;
    skill_name: string;
    baseline: number;
    current: number;
    points: SkillGraphPoint[];
}

export interface ParentsIndexProps {
    child_name: string | null;
    assessed_at: string | null;
    initial_assessment: AssessmentSkill[];
    current_skills: CurrentSkill[];
    timeline: TimelineEntry[];
    skill_graphs: SkillGraph[];
}

export interface DemoProgress {
    focusDuration: number;
    tasksCompleted: number;
    readingMinutes: number;
    streakDays: number;
    weeklyMinutes: number[];
    weeklyLabels: string[];
}
