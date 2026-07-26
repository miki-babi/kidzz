import { Head } from '@inertiajs/react';
import { ParentsPageHeader } from '@/components/parents/parents-page-header';
import { ParentsPageShell } from '@/components/parents/parents-page-shell';
import { ProgressJourney } from '@/components/parents/progress-journey';
import { ProgressSummaryHero } from '@/components/parents/progress-summary-hero';
import { RecentActivityCard } from '@/components/parents/recent-activity-card';
import { RecommendedNextStepCard } from '@/components/parents/recommended-next-step-card';
import { ShadingProgressCard } from '@/components/parents/shading-progress-card';
import { SkillsAtAGlance } from '@/components/parents/skills-at-a-glance';
import type { ParentsIndexProps } from '@/types/parents';

export default function ParentsIndex({
    child_name,
    assessed_at,
    summary,
    focus_skills,
    recommended_games,
    current_skills,
    timeline,
    shading_summary,
}: ParentsIndexProps) {
    return (
        <>
            <Head title="Parent Overview" />

            <ParentsPageShell>
                <ParentsPageHeader
                    title={
                        child_name
                            ? `Hi — here's how ${child_name} is doing`
                            : "Hi — here's how your child is doing"
                    }
                    subtitle="Encouraging progress, clear focus areas, and the next best games to try"
                    active="overview"
                />

                <div className="flex-1 space-y-6 lg:space-y-8">
                    <ProgressSummaryHero
                        childName={child_name}
                        summary={summary}
                    />

                    <RecommendedNextStepCard
                        childName={child_name}
                        focusSkills={focus_skills}
                        recommendedGames={recommended_games}
                    />

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-start xl:gap-8">
                        <SkillsAtAGlance
                            childName={child_name}
                            skills={current_skills}
                        />
                        <ProgressJourney
                            childName={child_name}
                            assessedAt={assessed_at}
                            summary={summary}
                            timeline={timeline}
                            focusSkills={focus_skills}
                        />
                    </div>

                    <RecentActivityCard
                        childName={child_name}
                        timeline={timeline}
                    />

                    <ShadingProgressCard summary={shading_summary} />
                </div>
            </ParentsPageShell>
        </>
    );
}
