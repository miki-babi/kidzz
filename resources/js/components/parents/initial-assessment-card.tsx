import { ClipboardList } from 'lucide-react';
import { formatDate } from '@/lib/formatters';
import type { AssessmentSkill } from '@/types/parents';

interface InitialAssessmentCardProps {
    childName: string | null;
    assessedAt: string | null;
    skills: AssessmentSkill[];
}

export function InitialAssessmentCard({
    childName,
    assessedAt,
    skills,
}: InitialAssessmentCardProps) {
    return (
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-10 items-center justify-center rounded-xl border-2 border-duo-border bg-[#E8F4FD] shadow-[0_2px_0_var(--color-duo-shadow)]">
                        <ClipboardList
                            className="size-5 text-duo-blue"
                            strokeWidth={2.5}
                        />
                    </span>
                    <div>
                        <h2 className="text-xl font-black text-duo-text">
                            Initial Assessment
                        </h2>
                        <p className="mt-0.5 text-sm font-bold text-duo-textlight">
                            {childName
                                ? `${childName}'s baseline`
                                : 'Baseline scores'}
                        </p>
                    </div>
                </div>
                <span className="rounded-full border border-duo-border bg-duo-surface px-3 py-1 text-xs font-bold text-duo-textlight">
                    {formatDate(assessedAt, 'Not yet assessed')}
                </span>
            </div>

            {skills.length > 0 ? (
                <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {skills.map((skill) => (
                        <li
                            key={skill.skill_id}
                            className="flex items-center justify-between gap-3 rounded-xl border border-duo-border/80 bg-duo-surface px-4 py-3"
                        >
                            <span className="truncate text-sm font-bold text-duo-text">
                                {skill.skill_name}
                            </span>
                            <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-sm font-black text-duo-blue shadow-[0_1px_0_var(--color-duo-shadow)]">
                                {skill.score} pts
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="rounded-xl border border-dashed border-duo-border bg-duo-surface px-4 py-6 text-center text-sm font-medium text-duo-textlight">
                    Complete onboarding to record initial assessment scores.
                </p>
            )}
        </section>
    );
}
