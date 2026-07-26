import { PartyPopper, Sparkles, Target } from 'lucide-react';
import type { ProgressSummary } from '@/types/parents';

type ProgressSummaryHeroProps = {
    childName: string | null;
    summary: ProgressSummary;
};

function StatChip({
    label,
    value,
    tone,
}: {
    label: string;
    value: string;
    tone: 'green' | 'blue' | 'yellow';
}) {
    const toneClasses = {
        green: 'border-duo-green/30 bg-duo-greenlight text-duo-darkgreen dark:border-duo-green/40 dark:bg-duo-green/15 dark:text-duo-green',
        blue: 'border-duo-blue/30 bg-[#E8F4FD] text-duo-blue dark:border-duo-blue/40 dark:bg-duo-blue/15 dark:text-duo-blue',
        yellow: 'border-duo-orange/30 bg-duo-yellowlight text-duo-orange dark:border-duo-orange/40 dark:bg-duo-orange/15 dark:text-duo-orange',
    }[tone];

    return (
        <div
            className={`rounded-2xl border-2 px-4 py-3 shadow-[0_2px_0_var(--color-duo-shadow)] dark:shadow-none ${toneClasses}`}
        >
            <p className="text-xs font-bold tracking-wide uppercase opacity-80">
                {label}
            </p>
            <p className="mt-1 text-xl font-black tracking-tight sm:text-2xl">
                {value}
            </p>
        </div>
    );
}

export function ProgressSummaryHero({
    childName,
    summary,
}: ProgressSummaryHeroProps) {
    const name = childName ?? 'your child';
    const hasProgress = summary.skills_improving > 0;
    const hasPractice = summary.skills_needs_practice > 0;

    const headline = hasProgress
        ? `${name} is making great progress!`
        : summary.games_played > 0
          ? `${name} is building strong learning habits.`
          : `Here's how ${name} is doing.`;

    const supporting = hasProgress
        ? `Improved in ${summary.skills_improving} skill${summary.skills_improving === 1 ? '' : 's'} since the initial assessment.`
        : hasPractice
          ? `We've spotted ${summary.skills_needs_practice} skill${summary.skills_needs_practice === 1 ? '' : 's'} that need a little more practice.`
          : 'Complete the assessment and play a few games to start tracking progress.';

    return (
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl min-w-0">
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-duo-border bg-duo-surface px-3 py-1 text-xs font-bold text-duo-textlight dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                        <Sparkles className="size-3.5 text-duo-yellow" />
                        Parent overview
                    </div>
                    <h2 className="flex flex-wrap items-center gap-2 text-2xl font-black tracking-tight text-duo-text sm:text-3xl dark:text-white">
                        {headline}
                        {hasProgress && (
                            <PartyPopper className="size-7 text-duo-orange" />
                        )}
                    </h2>
                    <p className="mt-2 text-sm font-bold text-duo-textlight sm:text-base dark:text-zinc-400">
                        {supporting}
                    </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-duo-border bg-duo-surface px-3 py-2 text-sm font-bold text-duo-textlight dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                    <Target className="size-4 text-duo-blue" />
                    {summary.games_played} game
                    {summary.games_played === 1 ? '' : 's'} ·{' '}
                    {summary.focus_duration_minutes} min ·{' '}
                    {summary.task_accuracy}% accuracy
                </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatChip
                    label="Overall progress"
                    value={`↑ ${summary.total_points_gained} pts`}
                    tone="green"
                />
                <StatChip
                    label="Improving"
                    value={`${summary.skills_improving} skill${summary.skills_improving === 1 ? '' : 's'}`}
                    tone="blue"
                />
                <StatChip
                    label="Needs practice"
                    value={`${summary.skills_needs_practice} skill${summary.skills_needs_practice === 1 ? '' : 's'}`}
                    tone="yellow"
                />
            </div>
        </section>
    );
}
