import { Users } from 'lucide-react';

type KidTopBarProps = {
    onFamilyClick: () => void;
};

export function KidTopBar({ onFamilyClick }: KidTopBarProps) {
    return (
        <header className="flex shrink-0 items-center px-4 pt-3 pb-2 sm:px-6 sm:pt-4 lg:px-8">
            <button
                type="button"
                onClick={onFamilyClick}
                className="flex items-center gap-2 rounded-full bg-black/25 px-3.5 py-2 text-sm font-bold text-white backdrop-blur-sm transition-all hover:bg-black/35 active:scale-[0.97] sm:px-4 sm:text-base"
            >
                <Users className="size-4 sm:size-5" aria-hidden />
                Family
            </button>
        </header>
    );
}
