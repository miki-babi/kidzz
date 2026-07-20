import { Head } from '@inertiajs/react';
import { BookOpen, ClipboardCheck, Target } from 'lucide-react';
import { InitialAssessmentCard } from '@/components/parents/initial-assessment-card';
import { MetricBadge } from '@/components/parents/metric-badge';
import { ParentsPageHeader } from '@/components/parents/parents-page-header';
import { ParentsPageShell } from '@/components/parents/parents-page-shell';
import { ProgressTimeline } from '@/components/parents/progress-timeline';
import { SkillTrendSummaryCard } from '@/components/parents/skill-trend-summary-card';
import type { ParentsIndexProps } from '@/types/parents';

export default function ParentsIndex({
    child_name,
    assessed_at,
    focus_duration_minutes,
    task_accuracy,
    tracked_skills,
    initial_assessment,
    current_skills,
    timeline,
}: ParentsIndexProps) {
    return (
        <>
            <Head title="Progress Report" />

            <ParentsPageShell>
                <ParentsPageHeader
                    title={
                        child_name
                            ? `${child_name}'s Progress`
                            : 'Child Progress'
                    }
                    subtitle="Skill journey from initial assessment through game play"
                    active="progress"
                />

                <div className="flex-1 space-y-6 lg:space-y-8">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-5">
                        <MetricBadge
                            icon={Target}
                            value={focus_duration_minutes}
                            suffix=" min"
                            label="Focus Duration"
                            bgClassName="bg-duo-yellowlight"
                            iconClassName="text-duo-orange"
                        />
                        <MetricBadge
                            icon={ClipboardCheck}
                            value={task_accuracy}
                            suffix="%"
                            label="Task Accuracy"
                            bgClassName="bg-[#E8F4FD]"
                            iconClassName="text-duo-blue"
                        />
                        <MetricBadge
                            icon={BookOpen}
                            value={tracked_skills}
                            label="Tracked Skills"
                            bgClassName="bg-[#F3E8FF]"
                            iconClassName="text-duo-purple"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-start xl:gap-8">
                        <InitialAssessmentCard
                            childName={child_name}
                            assessedAt={assessed_at}
                            skills={initial_assessment}
                        />

                        <SkillTrendSummaryCard skills={current_skills} />
                    </div>

                    <ProgressTimeline timeline={timeline} />
                </div>
            </ParentsPageShell>
        </>
    );
}
