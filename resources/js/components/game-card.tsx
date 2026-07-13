import { Link } from '@inertiajs/react';
import { Lock, PlayCircle, Zap, Lightbulb } from 'lucide-react';

export interface GameCardData {
    id: number;
    name: string;
    description: string | null;
    category: string | null;
    routePath: string;
    imagePath: string | null;
    is_free: boolean;
    is_locked: boolean;
    has_hints?: boolean;
    hints_count?: number;
    hint_used?: boolean;
}

type Props = {
    game: GameCardData;
    href: string;
    showPlayButton?: boolean;
    onLockedClick?: () => void;
};

export function getGameEmoji(name: string): string {
    const emojiMap: Record<string, string> = {
        'Brush Teeth': '🪥',
        'Hand Washing': '🧼',
        Dressing: '👕',
        Emotions: '😊',
        'Match Colors': '🎨',
        Memory: '🧠',
        Patterns: '🔷',
        Sorting: '📦',
        Sequencing: '🧩',
        'Cause & Effect': '⚡',
        CauseEffect: '⚡',
        'Trace Letters': '✏️',
        'Trace Fidel': '✏️',
    };

    for (const [key, emoji] of Object.entries(emojiMap)) {
        if (name.toLowerCase().includes(key.toLowerCase())) {
            return emoji;
        }
    }

    return '🎮';
}

export default function GameCard({
    game,
    href,
    showPlayButton = true,
    onLockedClick,
}: Props) {
    const content = (
        <div
            className={`group relative overflow-hidden rounded-2xl border-2 transition-all duration-200 ${
                game.is_locked
                    ? 'border-neutral-200 bg-neutral-100/80'
                    : 'border-[#E5E5E5] bg-white hover:-translate-y-0.5 hover:border-[#cccccc]'
            }`}
        >
            <div
                className={`relative aspect-[16/10] overflow-hidden ${
                    game.is_locked
                        ? ' '
                        : 'bg-gradient-to-br from-[#F7F7F8] to-[#E8E8EC]'
                }`}
            >
                {game.imagePath ? (
                    <img
                        src={game.imagePath}
                        alt={game.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <span className="text-5xl sm:text-7xl">
                            {getGameEmoji(game.name)}
                        </span>
                    </div>
                )}
            </div>

            <div className="space-y-3 p-3 sm:p-4">
                <div className="flex items-start justify-between gap-2 sm:gap-3">
                    <div className="min-w-0 flex-1">
                        <h3 className="truncate text-base font-black text-[#3C3C3C] sm:text-lg">
                            {game.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-2 text-xs font-medium text-[#777777] sm:line-clamp-1 sm:text-sm">
                            {game.description ?? 'A playful learning activity.'}
                        </p>
                    </div>
                </div>

                {showPlayButton && (
                    game.is_locked ? (
                        <span
                            className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#FF9600] py-3 text-center text-sm font-black tracking-wider text-white uppercase shadow-[0_4px_0_#CC7800]"
                        >
                            <Lock className="h-4 w-4" />
                            {onLockedClick ? 'Unlock' : 'Paused'}
                        </span>
                    ) : (
                        <span className="btn-duo-red relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl py-3 text-center text-sm font-black tracking-wider text-white uppercase">
                            <PlayCircle className="h-4 w-4" fill="white" />
                            Play
                        </span>
                    )
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-bold tracking-widest text-neutral-400 uppercase sm:text-[11px]">
                        {game.category ?? 'Other'}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                        {game.has_hints && (
                            <span
                                className={`inline-flex items-center gap-1 rounded-full border-2 px-2 py-0.5 text-[10px] font-black tracking-wider uppercase ${
                                    game.hint_used
                                        ? 'border-[#FFC800] bg-[#FFF8D6] text-[#CC7800]'
                                        : 'border-[#1CB0F6] bg-[#DDF4FF] text-[#0E7DB3]'
                                }`}
                            >
                                <Lightbulb className="h-3 w-3" />
                                {game.hint_used ? 'Hint used' : 'Hints'}
                            </span>
                        )}
                        {game.is_free && !game.is_locked && (
                            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#58CC02] bg-[#DDF4D4] px-2 py-0.5 text-[10px] font-black tracking-wider text-[#3FA002] uppercase">
                                <Zap className="h-3 w-3" />
                                Free
                            </span>
                        )}
                        {game.is_locked && (
                            <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#FF9600] bg-[#FFF0D4] px-2 py-0.5 text-[10px] font-black tracking-wider text-[#CC7800] uppercase">
                                <Lock className="h-3 w-3" />
                                Locked
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    if (game.is_locked && onLockedClick) {
        return (
            <div
                role="button"
                tabIndex={0}
                onClick={onLockedClick}
                onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onLockedClick();
                    }
                }}
                className="w-full cursor-pointer text-left"
            >
                {content}
            </div>
        );
    }

    if (game.is_locked) {
        return <div className="w-full cursor-not-allowed">{content}</div>;
    }

    return (
        <Link href={href} className="block">
            {content}
        </Link>
    );
}
