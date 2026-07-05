import { Head } from '@inertiajs/react';
import HeroSection from '@/components/hero';
import { AnywhereLearningSection } from '@/components/landing/anywhere-learning-section';
import { NewsSection } from '@/components/landing/news-section';
import {
    PlayLearnSection,
    SolutionsBannerSection,
} from '@/components/landing/play-learn-section';
import { PartnersSection } from '@/components/landing/partners-section';
import { ProgressTrackingSection } from '@/components/landing/progress-tracking-section';
import { TeamSection } from '@/components/landing/team-section';
import { TestimonialsSection } from '@/components/landing/testimonials-section';

export default function Landing() {
    return (
        <>
            <Head title="Lifeline Addis - Learn Through Play" />
            <HeroSection />
            <PartnersSection />
            <PlayLearnSection />
            <SolutionsBannerSection />
            <ProgressTrackingSection />
            <AnywhereLearningSection />
            <TestimonialsSection />
            <TeamSection />
            <NewsSection />
        </>
    );
}
