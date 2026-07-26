import { Info, TrendingUp } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatDelta } from '@/lib/formatters';
import type { CurrentSkill, SkillProgressStatus } from '@/types/parents';

type SkillsAtAGlanceProps = {
    childName: string | null;
    skills: CurrentSkill[];
};

function statusLabel(status: SkillProgressStatus): string {
    switch (status) {
        case 'improving':
            return 'Improving';
        case 'needs_practice':
            return 'Needs more practice';
        case 'declining':
            return 'Needs attention';
        case 'stable':
            return 'Stable';
    }
}

function statusClasses(status: SkillProgressStatus): string {
    switch (status) {
        case 'improving':
            return 'bg-duo-greenlight text-duo-darkgreen dark:bg-duo-green/20 dark:text-duo-green';
        case 'needs_practice':
            return 'bg-duo-yellowlight text-duo-orange dark:bg-duo-orange/20 dark:text-duo-orange';
        case 'declining':
            return 'bg-duo-redlight text-duo-darkred dark:bg-duo-red/20 dark:text-duo-red';
        case 'stable':
            return 'bg-duo-surface text-duo-textlight dark:bg-zinc-800 dark:text-zinc-400';
    }
}

function barColor(status: SkillProgressStatus): string {
    switch (status) {
        case 'improving':
            return 'bg-duo-green';
        case 'needs_practice':
            return 'bg-duo-orange';
        case 'declining':
            return 'bg-duo-red';
        case 'stable':
            return 'bg-duo-blue';
    }
}

export function SkillsAtAGlance({ childName, skills }: SkillsAtAGlanceProps) {
    const maxScore = Math.max(1, ...skills.map((skill) => skill.score));
    const sorted = [...skills].sort((a, b) => {
        if (b.change_from_baseline !== a.change_from_baseline) {
            return b.change_from_baseline - a.change_from_baseline;
        }

        return a.skill_name.localeCompare(b.skill_name);
    });

    return (
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
            <div className="mb-5 flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl border-2 border-duo-border bg-duo-greenlight shadow-[0_2px_0_var(--color-duo-shadow)] dark:border-zinc-700 dark:bg-duo-green/15 dark:shadow-none">
                    <TrendingUp
                        className="size-5 text-duo-green"
                        strokeWidth={2.5}
                    />
                </span>
                <div>
                    <h2 className="text-xl font-black text-duo-text dark:text-white">
                        {childName
                            ? `${childName}'s Skills`
                            : 'Skills at a glance'}
                    </h2>
                    <p className="text-sm font-bold text-duo-textlight dark:text-zinc-400">
                        Progress since the initial assessment
                    </p>
                </div>
            </div>

            {sorted.length === 0 ? (
                <p className="rounded-xl border border-dashed border-duo-border bg-duo-surface px-4 py-6 text-center text-sm font-medium text-duo-textlight dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                    Complete onboarding and play games to see skill progress.
                </p>
            ) : (
                <ul className="space-y-4">
                    {sorted.map((skill) => {
                        const width = Math.max(
                            8,
                            Math.round((skill.score / maxScore) * 100),
                        );

                        return (
                            <li key={skill.skill_id} className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <p className="truncate text-sm font-black text-duo-text dark:text-zinc-100">
                                            {skill.skill_name}
                                        </p>
                                        {skill.description && (
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <button
                                                        type="button"
                                                        className="rounded-full p-0.5 text-duo-textlight transition-colors hover:text-duo-blue focus-visible:ring-2 focus-visible:ring-duo-blue focus-visible:outline-none dark:text-zinc-500"
                                                        aria-label={`About ${skill.skill_name}`}
                                                    >
                                                        <Info className="size-3.5" />
                                                    </button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    {skill.description}
                                                </TooltipContent>
                                            </Tooltip>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold text-duo-textlight dark:text-zinc-400">
                                            {skill.baseline_score} →{' '}
                                            {skill.score}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-black ${statusClasses(skill.status)}`}
                                        >
                                            {statusLabel(skill.status)}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-1 text-xs font-black ${
                                                skill.change_from_baseline > 0
                                                    ? 'bg-duo-greenlight text-duo-darkgreen dark:bg-duo-green/20 dark:text-duo-green'
                                                    : skill.change_from_baseline <
                                                        0
                                                      ? 'bg-duo-redlight text-duo-darkred dark:bg-duo-red/20 dark:text-duo-red'
                                                      : 'bg-duo-surface text-duo-textlight dark:bg-zinc-800 dark:text-zinc-400'
                                            }`}
                                        >
                                            {formatDelta(
                                                skill.change_from_baseline,
                                            )}
                                        </span>
                                    </div>
                                </div>
                                <div className="progress-duo dark:bg-zinc-800">
                                    <div
                                        className={barColor(skill.status)}
                                        style={{ width: `${width}%` }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
