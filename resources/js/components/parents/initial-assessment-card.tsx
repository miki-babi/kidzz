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
        <div className="rounded-2xl border-2 border-duo-border bg-white p-6 shadow-[0_4px_0_var(--color-duo-shadow)]">
            <div className="mb-4 flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-duo-blue" />
                <h2 className="text-xl font-black text-duo-text">
                    Initial Assessment
                </h2>
            </div>
            <p className="mb-4 text-sm font-bold text-duo-textlight">
                {childName ? `${childName}'s baseline` : 'Baseline scores'} ·{' '}
                {formatDate(assessedAt, 'Not yet assessed')}
            </p>
            {skills.length > 0 ? (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {skills.map((skill) => (
                        <li
                            key={skill.skill_id}
                            className="flex items-center justify-between rounded-xl bg-duo-surface px-4 py-3"
                        >
                            <span className="text-sm font-bold text-duo-text">
                                {skill.skill_name}
                            </span>
                            <span className="text-sm font-black text-duo-blue">
                                {skill.score} pts
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-sm font-medium text-duo-textlight">
                    Complete onboarding to record initial assessment scores.
                </p>
            )}
        </div>
    );
}
