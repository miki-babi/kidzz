import { CalendarDays, Flag, Gamepad2, Sparkles } from 'lucide-react';
import { formatDate } from '@/lib/formatters';
import type {
    FocusSkill,
    GameSessionTimelineEntry,
    ProgressSummary,
    TimelineEntry,
} from '@/types/parents';

type ProgressJourneyProps = {
    childName: string | null;
    assessedAt: string | null;
    summary: ProgressSummary;
    timeline: TimelineEntry[];
    focusSkills: FocusSkill[];
};

function formatShortDate(dateStr: string | null): string {
    if (!dateStr) {
        return 'Not yet';
    }

    return new Date(dateStr).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

export function ProgressJourney({
    childName,
    assessedAt,
    summary,
    timeline,
    focusSkills,
}: ProgressJourneyProps) {
    const name = childName ?? 'Your child';
    const sessions = timeline.filter(
        (entry): entry is GameSessionTimelineEntry =>
            entry.type === 'game_session',
    );
    const firstSession = [...sessions].sort((a, b) => {
        const aTime = a.occurred_at ? new Date(a.occurred_at).getTime() : 0;
        const bTime = b.occurred_at ? new Date(b.occurred_at).getTime() : 0;

        return aTime - bTime;
    })[0];
    const latestSession = sessions[0];
    const focusLabel =
        focusSkills.length === 0
            ? 'Keep exploring games'
            : `Practice ${focusSkills.map((skill) => skill.skill_name).join(' & ')}`;

    const milestones = [
        {
            id: 'assessment',
            icon: CalendarDays,
            title: 'Initial Assessment',
            detail: assessedAt
                ? `Completed ${formatShortDate(assessedAt)}`
                : 'Not completed yet',
            tone: 'blue' as const,
        },
        {
            id: 'first-games',
            icon: Gamepad2,
            title:
                sessions.length > 0
                    ? `First ${Math.min(sessions.length, 4)} game${Math.min(sessions.length, 4) === 1 ? '' : 's'}`
                    : 'First games',
            detail: firstSession
                ? `${formatShortDate(firstSession.occurred_at)} · started with ${firstSession.game_name}`
                : 'Waiting for the first play session',
            tone: 'purple' as const,
        },
        {
            id: 'progress',
            icon: Sparkles,
            title:
                summary.skills_improving > 0
                    ? `${summary.skills_improving} skill${summary.skills_improving === 1 ? '' : 's'} improved`
                    : 'Skill progress',
            detail:
                summary.skills_improving > 0
                    ? `↑ ${summary.total_points_gained} points since assessment`
                    : latestSession
                      ? `Latest play: ${formatDate(latestSession.occurred_at)}`
                      : 'Progress will appear after games are played',
            tone: 'green' as const,
        },
        {
            id: 'next-goal',
            icon: Flag,
            title: 'Next Goal',
            detail: focusLabel,
            tone: 'orange' as const,
        },
    ];

    const toneMap = {
        blue: 'bg-[#E8F4FD] text-duo-blue dark:bg-duo-blue/15',
        purple: 'bg-[#F3E8FF] text-duo-purple dark:bg-duo-purple/15',
        green: 'bg-duo-greenlight text-duo-green dark:bg-duo-green/15',
        orange: 'bg-duo-yellowlight text-duo-orange dark:bg-duo-orange/15',
    };

    return (
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
            <div className="mb-5">
                <h2 className="text-xl font-black text-duo-text dark:text-white">
                    {name}&apos;s Progress Journey
                </h2>
                <p className="mt-1 text-sm font-bold text-duo-textlight dark:text-zinc-400">
                    Assessment → practice → progress → next goal
                </p>
            </div>

            <div className="mb-5 hidden items-center gap-2 md:flex">
                {['Assessment', 'Week 1', 'Practice', 'Today'].map(
                    (label, index) => (
                        <div key={label} className="flex items-center gap-2">
                            <span className="rounded-full border-2 border-duo-border bg-duo-surface px-3 py-1 text-xs font-black text-duo-text dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                                {label}
                            </span>
                            {index < 3 && (
                                <span className="h-0.5 w-8 bg-duo-border dark:bg-zinc-700" />
                            )}
                        </div>
                    ),
                )}
            </div>

            <ol className="space-y-3">
                {milestones.map((milestone) => {
                    const Icon = milestone.icon;

                    return (
                        <li
                            key={milestone.id}
                            className="flex items-start gap-3 rounded-xl border border-duo-border/80 bg-duo-surface px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800/70"
                        >
                            <span
                                className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${toneMap[milestone.tone]}`}
                            >
                                <Icon className="size-4" strokeWidth={2.5} />
                            </span>
                            <div className="min-w-0">
                                <p className="text-sm font-black text-duo-text dark:text-zinc-100">
                                    {milestone.title}
                                </p>
                                <p className="mt-0.5 text-xs font-bold text-duo-textlight dark:text-zinc-400">
                                    {milestone.detail}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>

            {assessedAt && (
                <p className="mt-4 text-xs font-medium text-duo-textlight dark:text-zinc-500">
                    This assessment gives us a starting point for tracking{' '}
                    {name}&apos;s development.
                </p>
            )}
        </section>
    );
}
