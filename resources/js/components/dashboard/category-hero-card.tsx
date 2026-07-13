import { Link } from '@inertiajs/react';
import { getCategoryColor, getCategoryIcon } from '@/lib/game-categories';
import { games } from '@/routes';

export type CategoryCardData = {
    name: string;
    count: number;
    imagePath: string | null;
};

type CategoryHeroCardProps = {
    category: CategoryCardData;
    playAllowed?: boolean;
};

export function CategoryHeroCard({
    category,
    playAllowed = true,
}: CategoryHeroCardProps) {
    const color = getCategoryColor(category.name);
    const icon = getCategoryIcon(category.name);
    const href = games.url({ query: { category: category.name } });
    const label = category.count === 1 ? '1 Game' : `${category.count} Games`;

    const className =
        'group flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_8px_0_rgba(0,0,0,0.12)] sm:rounded-[2rem]';

    const content = (
        <>
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-gradient-to-b from-white to-[#F5F8FC]">
                {category.imagePath ? (
                    <img
                        src={category.imagePath}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <span
                        className="text-6xl sm:text-7xl lg:text-8xl"
                        aria-hidden
                    >
                        {icon}
                    </span>
                )}
            </div>

            <div
                className="shrink-0 px-4 py-3.5 text-center sm:px-5 sm:py-4"
                style={{ backgroundColor: color }}
            >
                <h2 className="truncate text-base font-extrabold tracking-tight text-white sm:text-lg lg:text-xl">
                    {category.name}
                </h2>
                <p className="mt-0.5 text-xs font-semibold text-white/90 sm:text-sm">
                    {label}
                </p>
            </div>
        </>
    );

    if (!playAllowed) {
        return (
            <div className={`${className} cursor-not-allowed opacity-80`} aria-disabled>
                {content}
            </div>
        );
    }

    return (
        <Link
            href={href}
            className={`${className} transition-transform active:translate-y-1 active:shadow-[0_4px_0_rgba(0,0,0,0.12)]`}
        >
            {content}
        </Link>
    );
}
