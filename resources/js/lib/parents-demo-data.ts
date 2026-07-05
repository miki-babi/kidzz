import type { DemoProgress } from '@/types/parents';

/** TODO: Replace with backend props when real metrics are available. */
export const demoProgress: DemoProgress & {
    focusMax: number;
    taskAccuracy: number;
    skillsMastered: number;
    skillsTotal: number;
    basicInformation: number;
    professionalEvaluation: number;
    diagnoses: number;
    communication: number;
    speakingSkills: number;
    understandingLanguage: number;
    learningConcepts: number;
    thinkingSkills: number;
    socialPlaySkills: number;
    interestsEngagement: number;
} = {
    focusDuration: 42,
    focusMax: 60,
    taskAccuracy: 94.8,
    skillsMastered: 12,
    skillsTotal: 20,
    tasksCompleted: 0,
    readingMinutes: 0,
    streakDays: 0,
    weeklyMinutes: [],
    weeklyLabels: [],
    basicInformation: 100,
    professionalEvaluation: 100,
    diagnoses: 80,
    communication: 72,
    speakingSkills: 78,
    understandingLanguage: 85,
    learningConcepts: 60,
    thinkingSkills: 70,
    socialPlaySkills: 65,
    interestsEngagement: 90,
};
