import { Head } from '@inertiajs/react';
import { BookOpen, ClipboardCheck, Target } from 'lucide-react';
import { InitialAssessmentCard } from '@/components/parents/initial-assessment-card';
import { MetricBadge } from '@/components/parents/metric-badge';
import { ParentsReportHeader } from '@/components/parents/parents-report-header';
import { ProgressTimeline } from '@/components/parents/progress-timeline';
import { SkillTrendSummaryCard } from '@/components/parents/skill-trend-summary-card';
import { demoProgress } from '@/lib/parents-demo-data';
import type { ParentsIndexProps } from '@/types/parents';

export default function ParentsIndex({
    child_name,
    assessed_at,
    initial_assessment,
    current_skills,
    timeline,
    skill_graphs,
}: ParentsIndexProps) {
    const trackedSkills =
        skill_graphs?.length ?? current_skills.length;
    const trackedTotal = Math.max(trackedSkills, 1);

    return (
        <>
            <Head title="Progress Report" />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-2 pb-8">
                <ParentsReportHeader childName={child_name} />

                <div className="flex-1 space-y-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <MetricBadge
                            icon={Target}
                            value={demoProgress.focusDuration}
                            suffix=" min"
                            label="Focus Duration"
                            bgColor="#FFF3C7"
                            iconColor="#FF9600"
                        />
                        <MetricBadge
                            icon={ClipboardCheck}
                            value={demoProgress.taskAccuracy}
                            suffix="%"
                            label="Task Accuracy"
                            bgColor="#E8F4FD"
                            iconColor="#1CB0F6"
                        />
                        <MetricBadge
                            icon={BookOpen}
                            value={`${trackedSkills}/${trackedTotal}`}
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
                </div>
            </div>
        </>
    );
}
