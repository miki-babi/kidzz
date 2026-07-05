import {
    ArrowDownRight,
    ArrowUpRight,
    TrendingUp,
} from 'lucide-react';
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
        <div className="rounded-2xl border-2 border-duo-border bg-white p-6 shadow-[0_4px_0_var(--color-duo-shadow)]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-duo-green" />
                    <h2 className="text-xl font-black text-duo-text">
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
                <p className="text-sm font-medium text-duo-textlight">
                    No skill data yet. Complete onboarding and play games to see
                    trends.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border-2 border-green-100 bg-duo-greenlight p-4">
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
                                            <p className="text-sm font-bold text-duo-text">
                                                {skill.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-duo-textlight">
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

                    <div className="rounded-2xl border-2 border-red-100 bg-duo-redlight p-4">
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
                                            <p className="text-sm font-bold text-duo-text">
                                                {skill.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-duo-textlight">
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
