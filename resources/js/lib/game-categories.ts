const categoryIconMap: Record<string, string> = {
    'Communication Skill': '💬',
    'Daily Routine': '⏰',
    'Sensory Space': '🖐️',
    'Social Skills': '🤝',
    Emotions: '😊',
    Learning: '📚',
    Games: '🎮',
    Recommended: '⭐',
};

const categoryColorMap: Record<string, string> = {
    'Daily Routine': '#1CB0F6',
    'Communication Skill': '#9B6BFF',
    'Sensory Space': '#C44DFF',
    'Social Skills': '#58CC02',
    Emotions: '#FF9600',
    Learning: '#1CB0F6',
    Games: '#CE82FF',
    Recommended: '#FFC800',
};

const fallbackColors = ['#1CB0F6', '#9B6BFF', '#C44DFF', '#FF9600', '#58CC02'];

export function getCategoryIcon(category: string): string {
    return categoryIconMap[category] ?? '📖';
}

export function getCategoryColor(category: string): string {
    if (categoryColorMap[category]) {
        return categoryColorMap[category];
    }

    let hash = 0;

    for (let i = 0; i < category.length; i++) {
        hash = (hash + category.charCodeAt(i) * (i + 1)) % fallbackColors.length;
    }

    return fallbackColors[hash] ?? fallbackColors[0];
}
