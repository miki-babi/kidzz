const categoryIconMap: Record<string, string> = {
    'Communication Skill': '💬',
    'Daily Routine': '⏰',
    'Sensory Space': '🖐️',
    'Social Skills': '🤝',
    Emotions: '😊',
    Learning: '📚',
    Games: '🎮',
};

export function getCategoryIcon(category: string): string {
    return categoryIconMap[category] ?? '📖';
}
