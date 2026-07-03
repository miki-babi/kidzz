import { Head } from '@inertiajs/react';
import {
    Target,
    ClipboardCheck,
    BookOpen,
    Flame,
    Zap,
    CheckCircle2,
    Circle,
    ArrowUpRight,
    ArrowDownRight,
    ClipboardList,
    History,
    TrendingUp,
} from 'lucide-react';
import AppDashboardLayout from '@/layouts/app/app-dashboard-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Progress Report',
        href: '/parents',
    },
];

interface AssessmentSkill {
    skill_id: number;
    skill_name: string;
    score: number;
}

interface CurrentSkill {
    skill_id: number;
    skill_name: string;
    score: number;
    change_from_baseline: number;
}

interface TimelineSkillChange {
    skill_id: number;
    skill_name: string;
    event_type: 'award' | 'regression' | 'onboarding';
    score_before: number;
    score_after: number;
    delta: number;
}

interface OnboardingTimelineEntry {
    type: 'onboarding';
    occurred_at: string | null;
    skills: AssessmentSkill[];
}

interface GameSessionTimelineEntry {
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

type TimelineEntry = OnboardingTimelineEntry | GameSessionTimelineEntry;

interface SkillGraphPoint {
    occurred_at: string;
    score: number;
    label: string;
    event_type: 'onboarding' | 'award' | 'regression';
    delta: number;
}

interface SkillGraph {
    skill_id: number;
    skill_name: string;
    baseline: number;
    current: number;
    points: SkillGraphPoint[];
}

interface ParentsIndexProps {
    child_name: string | null;
    assessed_at: string | null;
    initial_assessment: AssessmentSkill[];
    current_skills: CurrentSkill[];
    timeline: TimelineEntry[];
    skill_graphs: SkillGraph[];
}

// Demo data mapped from onboarding.tsx fields (mock/demo only)
const demoProgress = {
    focusDuration: 42,
    focusMax: 60,
    taskAccuracy: 94.8,
    skillsMastered: 12,
    skillsTotal: 20,
    weeklyImprovement: 12,
    weekData: [
        { day: 'Mon', minutes: 35, accuracy: 88 },
        { day: 'Tue', minutes: 40, accuracy: 90 },
        { day: 'Wed', minutes: 38, accuracy: 92 },
        { day: 'Thu', minutes: 45, accuracy: 93 },
        { day: 'Fri', minutes: 42, accuracy: 94.8 },
        { day: 'Sat', minutes: 0, accuracy: 0 },
        { day: 'Sun', minutes: 0, accuracy: 0 },
    ],
    basicInformation: 100,
    professionalEvaluation: 100,
    diagnoses: 80,
    communication: 72,
    speakingSkills: 78,
    understandingLanguage: 85,
    learningConcepts: 60,
    thinkingSkills: 70,
    socialPlaySkills: 65,
    interestsEngagement: 90,
};

function formatDate(dateStr: string | null): string {
    if (!dateStr) {
        return 'Not yet assessed';
    }

    const date = new Date(dateStr);

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function formatDuration(seconds: number): string {
    if (seconds < 60) {
        return `${seconds}s`;
    }

    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function formatDelta(delta: number): string {
    if (delta > 0) {
        return `+${delta}`;
    }

    return String(delta);
}

// ─── DUOLINGO-STYLE COMPONENTS ───

// Chunky 3D metric badge
function MetricBadge({
    icon: Icon,
    value,
    label,
    bgColor,
    iconColor,
    suffix,
}: {
    icon: any;
    value: number | string;
    label: string;
    bgColor: string;
    iconColor: string;
    suffix?: string;
}) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_4px_0_#C4C4C4] transition-all active:translate-y-0.5">
            <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#E5E5E5] shadow-[0_3px_0_#C4C4C4]"
                style={{ backgroundColor: bgColor }}
            >
                <Icon
                    className="h-8 w-8"
                    style={{ color: iconColor }}
                    strokeWidth={2.5}
                />
            </div>
            <div className="text-center">
                <span className="block text-3xl font-black text-[#3C3C3C]">
                    {value}
                    {suffix || ''}
                </span>
                <span className="block text-[11px] font-black tracking-widest text-[#777777] uppercase">
                    {label}
                </span>
            </div>
        </div>
    );
}

function SkillTrendSummaryCard({ skills }: { skills: CurrentSkill[] }) {
    const progressing = skills
        .filter((skill) => skill.change_from_baseline > 0)
        .sort((a, b) => b.change_from_baseline - a.change_from_baseline);

    const regressing = skills
        .filter((skill) => skill.change_from_baseline < 0)
        .sort((a, b) => a.change_from_baseline - b.change_from_baseline);

    const unchanged = skills.filter(
        (skill) => skill.change_from_baseline === 0,
    );

    const totalGain = progressing.reduce(
        (sum, skill) => sum + skill.change_from_baseline,
        0,
    );
    const totalLoss = Math.abs(
        regressing.reduce((sum, skill) => sum + skill.change_from_baseline, 0),
    );

    return (
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_4px_0_#C4C4C4]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-[#58CC02]" />
                    <h2 className="text-xl font-black text-[#3C3C3C]">
                        Skill Trends
                    </h2>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-black">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-green-700">
                        {progressing.length} progressing
                    </span>
                    <span className="rounded-full bg-red-100 px-3 py-1 text-red-700">
                        {regressing.length} regressing
                    </span>
                    {unchanged.length > 0 && (
                        <span className="rounded-full bg-neutral-100 px-3 py-1 text-neutral-600">
                            {unchanged.length} unchanged
                        </span>
                    )}
                </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border-2 border-green-100 bg-green-50 px-4 py-3">
                    <p className="text-xs font-bold tracking-wide text-green-700 uppercase">
                        Total gained
                    </p>
                    <p className="text-2xl font-black text-green-700">
                        +{totalGain} pts
                    </p>
                </div>
                <div className="rounded-xl border-2 border-red-100 bg-red-50 px-4 py-3">
                    <p className="text-xs font-bold tracking-wide text-red-700 uppercase">
                        Total lost
                    </p>
                    <p className="text-2xl font-black text-red-700">
                        -{totalLoss} pts
                    </p>
                </div>
            </div>

            {skills.length === 0 ? (
                <p className="text-sm font-medium text-[#777777]">
                    No skill data yet. Complete onboarding and play games to see
                    trends.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border-2 border-green-100 bg-[#F6FFF0] p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <ArrowUpRight className="h-4 w-4 text-green-600" />
                            <h3 className="text-sm font-black text-green-800">
                                Progressing
                            </h3>
                        </div>
                        {progressing.length > 0 ? (
                            <ul className="space-y-2">
                                {progressing.map((skill) => (
                                    <li
                                        key={skill.skill_id}
                                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2"
                                    >
                                        <div>
                                            <p className="text-sm font-bold text-[#3C3C3C]">
                                                {skill.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-[#777777]">
                                                {skill.score -
                                                    skill.change_from_baseline}{' '}
                                                → {skill.score} pts
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-black text-green-700">
                                            {formatDelta(
                                                skill.change_from_baseline,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-xs font-medium text-green-700/70">
                                No skills have improved yet since assessment.
                            </p>
                        )}
                    </div>

                    <div className="rounded-2xl border-2 border-red-100 bg-[#FFF5F5] p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <ArrowDownRight className="h-4 w-4 text-red-600" />
                            <h3 className="text-sm font-black text-red-800">
                                Regressing
                            </h3>
                        </div>
                        {regressing.length > 0 ? (
                            <ul className="space-y-2">
                                {regressing.map((skill) => (
                                    <li
                                        key={skill.skill_id}
                                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2"
                                    >
                                        <div>
                                            <p className="text-sm font-bold text-[#3C3C3C]">
                                                {skill.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-[#777777]">
                                                {skill.score -
                                                    skill.change_from_baseline}{' '}
                                                → {skill.score} pts
                                            </p>
                                        </div>
                                        <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-black text-red-700">
                                            {formatDelta(
                                                skill.change_from_baseline,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-xs font-medium text-red-700/70">
                                No skills have declined since assessment.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {unchanged.length > 0 && (
                <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3">
                    <p className="mb-2 text-xs font-black tracking-wide text-neutral-500 uppercase">
                        Unchanged since assessment
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {unchanged.map((skill) => (
                            <span
                                key={skill.skill_id}
                                className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-neutral-600"
                            >
                                {skill.skill_name} ({skill.score} pts)
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function InitialAssessmentCard({
    childName,
    assessedAt,
    skills,
}: {
    childName: string | null;
    assessedAt: string | null;
    skills: AssessmentSkill[];
}) {
    return (
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_4px_0_#C4C4C4]">
            <div className="mb-4 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-[#1CB0F6]" />
                <h2 className="text-xl font-black text-[#3C3C3C]">
                    Initial Assessment
                </h2>
            </div>
            <p className="mb-4 text-sm font-bold text-[#777777]">
                {childName ? `${childName}'s baseline` : 'Baseline scores'} ·{' '}
                {formatDate(assessedAt)}
            </p>
            {skills.length > 0 ? (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {skills.map((skill) => (
                        <li
                            key={skill.skill_id}
                            className="flex items-center justify-between rounded-xl bg-[#F7F7F8] px-4 py-3"
                        >
                            <span className="text-sm font-bold text-[#3C3C3C]">
                                {skill.skill_name}
                            </span>
                            <span className="text-sm font-black text-[#1CB0F6]">
                                {skill.score} pts
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm font-medium text-[#777777]">
                    Complete onboarding to record initial assessment scores.
                </p>
            )}
        </div>
    );
}

function ProgressTimeline({ timeline }: { timeline: TimelineEntry[] }) {
    const sessionEntries = timeline.filter(
        (entry): entry is GameSessionTimelineEntry =>
            entry.type === 'game_session',
    );

    return (
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_4px_0_#C4C4C4]">
            <div className="mb-4 flex items-center gap-2">
                <History className="h-5 w-5 text-[#A78BFA]" />
                <h2 className="text-xl font-black text-[#3C3C3C]">
                    Progress Story
                </h2>
            </div>

            {sessionEntries.length === 0 ? (
                <p className="text-sm font-medium text-[#777777]">
                    Play games to build a progress history.
                </p>
            ) : (
                <div className="space-y-4">
                    {sessionEntries.map((entry) => (
                        <div
                            key={`session-${entry.game_id}-${entry.occurred_at}`}
                            className="rounded-2xl border-2 border-[#E5E5E5] bg-[#FAFAFA] p-4"
                        >
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-black text-[#3C3C3C]">
                                            {entry.game_name}
                                        </p>
                                        <p className="text-xs font-bold text-[#777777]">
                                            {formatDate(entry.occurred_at)}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {entry.session_score !== null && (
                                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-black text-amber-700">
                                                Score {entry.session_score}
                                            </span>
                                        )}
                                        <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-xs font-bold text-neutral-600">
                                            {formatDuration(entry.duration)}
                                        </span>
                                    </div>
                                </div>

                                <div className="mb-3 flex flex-wrap gap-2 text-xs font-bold">
                                    {entry.total_awarded > 0 && (
                                        <span className="rounded-full bg-green-100 px-2.5 py-1 text-green-700">
                                            +{entry.total_awarded} awarded
                                        </span>
                                    )}
                                    {entry.total_regressed > 0 && (
                                        <span className="rounded-full bg-red-100 px-2.5 py-1 text-red-700">
                                            -{entry.total_regressed} regressed
                                        </span>
                                    )}
                                    <span
                                        className={`rounded-full px-2.5 py-1 ${
                                            entry.net_change >= 0
                                                ? 'bg-green-50 text-green-700'
                                                : 'bg-red-50 text-red-700'
                                        }`}
                                    >
                                        Net {formatDelta(entry.net_change)}
                                    </span>
                                    {entry.hint_count > 0 && (
                                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
                                            {entry.hint_count} hint
                                            {entry.hint_count !== 1 ? 's' : ''}
                                        </span>
                                    )}
                                    {entry.retry_count > 0 && (
                                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-orange-700">
                                            {entry.retry_count} retr
                                            {entry.retry_count !== 1
                                                ? 'ies'
                                                : 'y'}
                                        </span>
                                    )}
                                    {entry.regression_applied > 0 && (
                                        <span className="rounded-full bg-purple-50 px-2.5 py-1 text-purple-700">
                                            Regression ×
                                            {entry.regression_applied}
                                        </span>
                                    )}
                                </div>

                                {entry.skill_changes.length > 0 ? (
                                    <ul className="space-y-2">
                                        {entry.skill_changes.map((change) => (
                                            <li
                                                key={`${change.skill_id}-${change.event_type}`}
                                                className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-bold text-[#3C3C3C]">
                                                        {change.skill_name}
                                                    </p>
                                                    <p className="text-xs font-medium text-[#777777]">
                                                        {change.score_before} →{' '}
                                                        {change.score_after}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-black ${
                                                        change.delta > 0
                                                            ? 'bg-green-100 text-green-700'
                                                            : change.delta < 0
                                                              ? 'bg-red-100 text-red-700'
                                                              : 'bg-neutral-200 text-neutral-600'
                                                    }`}
                                                >
                                                    {formatDelta(change.delta)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs font-medium text-[#777777]">
                                        No skill score changes recorded.
                                    </p>
                                )}
                            </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Streak matrix - daily checkboxes
function StreakMatrix({ data }: { data: { day: string; minutes: number }[] }) {
    const dayLabels = ['M', 'T', 'W', 'Th', 'F', 'S', 'Su'];

    return (
        <div className="flex items-center justify-between gap-2 py-2">
            {data.map((d, i) => {
                const completed = d.minutes > 0;

                return (
                    <div
                        key={d.day}
                        className="flex flex-col items-center gap-1.5"
                    >
                        <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${
                                completed
                                    ? 'border-[#FF4B4B] bg-[#FF4B4B] shadow-[0_3px_0_#B30000]'
                                    : 'border-[#E5E5E5] bg-white shadow-[0_2px_0_#C4C4C4]'
                            }`}
                        >
                            {completed ? (
                                <Flame
                                    className="h-5 w-5 text-white"
                                    fill="white"
                                />
                            ) : (
                                <Circle className="h-5 w-5 text-[#C4C4C4]" />
                            )}
                        </div>
                        <span className="text-[11px] font-black text-[#777777]">
                            {dayLabels[i]}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}

// Weekly chart with 3D bars and milestone line
function WeeklyChart({
    data,
}: {
    data: { day: string; minutes: number; accuracy: number }[];
}) {
    const dailyGoal = 40;
    const maxMinutes = Math.max(...data.map((d) => d.minutes), dailyGoal);
    const goalPercent = (dailyGoal / maxMinutes) * 100;

    return (
        <div className="mt-4">
            {/* Streak matrix */}
            <StreakMatrix data={data} />

            {/* Bar chart with 3D bars */}
            <div className="relative mt-4">
                {/* Milestone goal line */}
                <div
                    className="absolute right-0 left-0 z-10 border-t-2 border-dashed border-[#FF4B4B]"
                    style={{ bottom: `${goalPercent}%` }}
                >
                    <span className="absolute -top-3 right-0 text-[10px] font-black tracking-wider text-[#FF4B4B] uppercase">
                        Daily Goal
                    </span>
                </div>

                <div className="flex h-32 items-end justify-between gap-2">
                    {data.map((day) => {
                        const heightPercent =
                            day.minutes > 0
                                ? (day.minutes / maxMinutes) * 100
                                : 0;
                        const hitGoal = day.minutes >= dailyGoal;

                        return (
                            <div
                                key={day.day}
                                className="flex flex-1 flex-col items-center gap-2"
                            >
                                <div className="relative flex h-24 w-full flex-col items-center justify-end">
                                    {day.minutes > 0 ? (
                                        <div className="relative w-full max-w-[36px]">
                                            {/* Base weight shadow */}
                                            <div
                                                className="absolute right-0.5 bottom-0 left-0.5 h-2 rounded-b-lg bg-neutral-400"
                                                style={{ height: '6px' }}
                                            />
                                            {/* Main bar */}
                                            <div
                                                className={`relative w-full overflow-hidden rounded-t-lg border-2 border-[#E5E5E5] transition-all duration-300 ${
                                                    hitGoal
                                                        ? 'bg-[#FF9600]'
                                                        : 'bg-[#58CC02]'
                                                }`}
                                                style={{
                                                    height: `${heightPercent}%`,
                                                    boxShadow:
                                                        '0 3px 0 #C4C4C4',
                                                }}
                                            >
                                                {/* Shiny highlight */}
                                                {hitGoal && (
                                                    <div className="absolute top-1 right-1 left-1 h-1 rounded-full bg-white/40" />
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="h-full w-full max-w-[36px] rounded-t-lg border-2 border-[#E5E5E5] bg-neutral-100" />
                                    )}
                                </div>
                                <span className="text-[11px] font-black text-[#777777]">
                                    {day.day}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Improvement badge */}
            <div className="mt-4 flex items-center justify-between">
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#E5E5E5] bg-[#FFF3C7] px-4 py-1.5 shadow-[0_2px_0_#C4C4C4]">
                    <Zap className="h-4 w-4 text-[#FF9600]" fill="#FF9600" />
                    <span className="text-xs font-black text-[#3C3C3C]">
                        On Fire! +12% 🎉
                    </span>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-[#777777]">
                    <ArrowUpRight className="h-4 w-4 text-[#58CC02]" />
                    <span>vs last week</span>
                </div>
            </div>
        </div>
    );
}

export default function ParentsIndex({
    child_name,
    assessed_at,
    initial_assessment,
    current_skills,
    timeline,
    skill_graphs,
}: ParentsIndexProps) {
    const p = demoProgress;

    return (
        <AppDashboardLayout breadcrumbs={breadcrumbs}>
            <Head title="Progress Report" />
            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-2 pb-8">
                {/* Page Header */}
                <div className="border-b-2 border-[#E5E5E5] pb-4">
                    <h1 className="text-4xl font-black tracking-tight text-[#3C3C3C]">
                        {child_name ? `${child_name}'s Progress` : 'Child Progress'}
                    </h1>
                    <p className="mt-1 text-sm font-bold text-[#777777]">
                        Skill journey from initial assessment through game play
                    </p>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 space-y-6">
                    {/* ─── 1. TOP HIGHLIGHTS ROW (Metric Badges) ─── */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <MetricBadge
                            icon={Target}
                            value={p.focusDuration}
                            suffix=" min"
                            label="Focus Duration"
                            bgColor="#FFF3C7"
                            iconColor="#FF9600"
                        />
                        <MetricBadge
                            icon={ClipboardCheck}
                            value={p.taskAccuracy}
                            suffix="%"
                            label="Task Accuracy"
                            bgColor="#E8F4FD"
                            iconColor="#1CB0F6"
                        />
                        <MetricBadge
                            icon={BookOpen}
                            value={`${skill_graphs?.length ?? current_skills.length}/${Math.max(skill_graphs?.length ?? current_skills.length, 1)}`}
                            label="Tracked Skills"
                            bgColor="#F3E8FF"
                            iconColor="#A78BFA"
                        />
                    </div>

                    <InitialAssessmentCard
                        childName={child_name}
                        assessedAt={assessed_at}
                        skills={initial_assessment}
                    />

                    <SkillTrendSummaryCard skills={current_skills} />

                    <ProgressTimeline timeline={timeline} />

                    {/* ─── 3. WEEKLY ACTIVITY CHART (demo) ─── */}
                    <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-6 shadow-[0_4px_0_#C4C4C4]">
                        <div className="mb-1 flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5 text-[#58CC02]" />
                            <h2 className="text-xl font-black text-[#3C3C3C]">
                                This Week
                            </h2>
                        </div>
                        <p className="mb-2 text-xs font-bold text-[#777777]">
                            Daily focus time and performance
                        </p>
                        <WeeklyChart data={p.weekData} />
                    </div>
                </div>
            </div>
        </AppDashboardLayout>
    );
}
