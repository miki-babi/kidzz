import { ArrowDownRight, ArrowUpRight, TrendingUp } from 'lucide-react';
import { formatDelta } from '@/lib/formatters';
import type { CurrentSkill } from '@/types/parents';

export function SkillTrendSummaryCard({ skills }: { skills: CurrentSkill[] }) {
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
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-10 items-center justify-center rounded-xl border-2 border-duo-border bg-duo-greenlight shadow-[0_2px_0_var(--color-duo-shadow)]">
                        <TrendingUp
                            className="size-5 text-duo-green"
                            strokeWidth={2.5}
                        />
                    </span>
                    <h2 className="text-xl font-black text-duo-text">
                        Skill Trends
                    </h2>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-black">
                    <span className="rounded-full bg-duo-greenlight px-3 py-1 text-duo-darkgreen">
                        {progressing.length} progressing
                    </span>
                    <span className="rounded-full bg-duo-redlight px-3 py-1 text-duo-darkred">
                        {regressing.length} regressing
                    </span>
                    {unchanged.length > 0 && (
                        <span className="rounded-full bg-duo-surface px-3 py-1 text-duo-textlight">
                            {unchanged.length} unchanged
                        </span>
                    )}
                </div>
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border-2 border-duo-green/25 bg-duo-greenlight px-4 py-3.5">
                    <p className="text-xs font-bold tracking-wide text-duo-darkgreen uppercase">
                        Total gained
                    </p>
                    <p className="mt-1 text-2xl font-black tracking-tight text-duo-darkgreen lg:text-3xl">
                        +{totalGain} pts
                    </p>
                </div>
                <div className="rounded-xl border-2 border-duo-red/25 bg-duo-redlight px-4 py-3.5">
                    <p className="text-xs font-bold tracking-wide text-duo-darkred uppercase">
                        Total lost
                    </p>
                    <p className="mt-1 text-2xl font-black tracking-tight text-duo-darkred lg:text-3xl">
                        -{totalLoss} pts
                    </p>
                </div>
            </div>

            {skills.length === 0 ? (
                <p className="rounded-xl border border-dashed border-duo-border bg-duo-surface px-4 py-6 text-center text-sm font-medium text-duo-textlight">
                    No skill data yet. Complete onboarding and play games to see
                    trends.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border-2 border-duo-green/20 bg-duo-greenlight/70 p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <ArrowUpRight className="size-4 text-duo-green" />
                            <h3 className="text-sm font-black text-duo-darkgreen">
                                Progressing
                            </h3>
                        </div>
                        {progressing.length > 0 ? (
                            <ul className="space-y-2">
                                {progressing.map((skill) => (
                                    <li
                                        key={skill.skill_id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-white/80 bg-white px-3 py-2.5 shadow-[0_1px_0_var(--color-duo-shadow)]"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-duo-text">
                                                {skill.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-duo-textlight">
                                                {skill.score -
                                                    skill.change_from_baseline}{' '}
                                                → {skill.score} pts
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-duo-greenlight px-2.5 py-1 text-xs font-black text-duo-darkgreen">
                                            {formatDelta(
                                                skill.change_from_baseline,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="rounded-xl bg-white/60 px-3 py-4 text-xs font-medium text-duo-darkgreen/70">
                                No skills have improved yet since assessment.
                            </p>
                        )}
                    </div>

                    <div className="rounded-2xl border-2 border-duo-red/20 bg-duo-redlight/70 p-4">
                        <div className="mb-3 flex items-center gap-2">
                            <ArrowDownRight className="size-4 text-duo-red" />
                            <h3 className="text-sm font-black text-duo-darkred">
                                Regressing
                            </h3>
                        </div>
                        {regressing.length > 0 ? (
                            <ul className="space-y-2">
                                {regressing.map((skill) => (
                                    <li
                                        key={skill.skill_id}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-white/80 bg-white px-3 py-2.5 shadow-[0_1px_0_var(--color-duo-shadow)]"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-duo-text">
                                                {skill.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-duo-textlight">
                                                {skill.score -
                                                    skill.change_from_baseline}{' '}
                                                → {skill.score} pts
                                            </p>
                                        </div>
                                        <span className="shrink-0 rounded-full bg-duo-redlight px-2.5 py-1 text-xs font-black text-duo-darkred">
                                            {formatDelta(
                                                skill.change_from_baseline,
                                            )}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="rounded-xl bg-white/60 px-3 py-4 text-xs font-medium text-duo-darkred/70">
                                No skills have declined since assessment.
                            </p>
                        )}
                    </div>
                </div>
            )}

            {unchanged.length > 0 && (
                <div className="mt-5 rounded-xl border-2 border-duo-border bg-duo-surface px-4 py-3.5">
                    <p className="mb-2.5 text-xs font-black tracking-wide text-duo-textlight uppercase">
                        Unchanged since assessment
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {unchanged.map((skill) => (
                            <span
                                key={skill.skill_id}
                                className="rounded-full border border-duo-border bg-white px-3 py-1.5 text-xs font-bold text-duo-text"
                            >
                                {skill.skill_name}{' '}
                                <span className="text-duo-textlight">
                                    ({skill.score} pts)
                                </span>
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
}
