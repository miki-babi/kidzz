import { Sparkles } from 'lucide-react';
import { getCategoryIcon } from '@/lib/game-categories';

interface CategoryTabsProps {
    categories: string[];
    activeCategory: string;
    recommendedCategory: string;
    onCategoryChange: (category: string) => void;
    showIcons?: boolean;
}

export function CategoryTabs({
    categories,
    activeCategory,
    recommendedCategory,
    onCategoryChange,
    showIcons = false,
}: CategoryTabsProps) {
    return (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {categories.map((category) => {
                const isActive = activeCategory === category;
                const isRecommended = category === recommendedCategory;

                return (
                    <button
                        key={category}
                        type="button"
                        onClick={() => onCategoryChange(category)}
                        className={`inline-flex shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black tracking-wider whitespace-nowrap uppercase transition-all active:translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm ${
                            isActive
                                ? 'border-duo-darkred bg-duo-red text-white shadow-[0_3px_0_var(--color-duo-redshadow)] hover:translate-y-px hover:shadow-[0_2px_0_var(--color-duo-redshadow)]'
                                : 'border-duo-border bg-white text-duo-textlight shadow-[0_2px_0_var(--color-duo-shadow)] hover:translate-y-px hover:bg-neutral-50 hover:shadow-[0_1px_0_var(--color-duo-shadow)]'
                        }`}
                    >
                        {showIcons && (
                            <span className="text-lg">
                                {getCategoryIcon(category)}
                            </span>
                        )}
                        <span>{category}</span>
                        {isRecommended && (
                            <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-extrabold tracking-widest uppercase">
                                {showIcons ? (
                                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                                ) : (
                                    <>
                                        <Sparkles className="h-3 w-3" /> Best
                                    </>
                                )}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
