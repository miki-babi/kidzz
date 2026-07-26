export type SkillProgressStatus =
    | 'improving'
    | 'needs_practice'
    | 'declining'
    | 'stable';

export interface AssessmentSkill {
    skill_id: number;
    skill_name: string;
    description: string | null;
    score: number;
}

export interface CurrentSkill {
    skill_id: number;
    skill_name: string;
    description: string | null;
    score: number;
    baseline_score: number;
    change_from_baseline: number;
    status: SkillProgressStatus;
}

export interface FocusSkill {
    skill_id: number;
    skill_name: string;
    description: string | null;
    score: number;
    baseline_score: number;
    change_from_baseline: number;
    status: SkillProgressStatus;
}

export interface RecommendedGame {
    id: number;
    name: string;
    route_path: string | null;
    description: string | null;
}

export interface ProgressSummary {
    total_points_gained: number;
    skills_improving: number;
    skills_stable: number;
    skills_needs_practice: number;
    skills_declining: number;
    games_played: number;
    focus_duration_minutes: number;
    task_accuracy: number;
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

export type TimelineEntry = OnboardingTimelineEntry | GameSessionTimelineEntry;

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

export interface ShadingSummary {
    attempts: number;
    completed_attempts: number;
    completion_rate: number;
    average_coverage: number;
    average_color_accuracy: number;
    boundary_control: number;
    average_checks: number;
    trend: 'improving' | 'steady' | 'declining' | 'not_enough_data';
    target_level: 1 | 2 | 3 | null;
    profile_score: number | null;
}

export interface ParentsIndexProps {
    child_name: string | null;
    assessed_at: string | null;
    focus_duration_minutes: number;
    task_accuracy: number;
    tracked_skills: number;
    games_played: number;
    summary: ProgressSummary;
    focus_skills: FocusSkill[];
    recommended_games: RecommendedGame[];
    initial_assessment: AssessmentSkill[];
    current_skills: CurrentSkill[];
    timeline: TimelineEntry[];
    skill_graphs: SkillGraph[];
    shading_summary: ShadingSummary;
}
