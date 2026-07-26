import { Link } from '@inertiajs/react';
import { ArrowRight, Gamepad2, Target } from 'lucide-react';
import { dashboard } from '@/routes';
import { show as gamesShow } from '@/routes/games';
import type { FocusSkill, RecommendedGame } from '@/types/parents';

type RecommendedNextStepCardProps = {
    childName: string | null;
    focusSkills: FocusSkill[];
    recommendedGames: RecommendedGame[];
};

export function RecommendedNextStepCard({
    childName,
    focusSkills,
    recommendedGames,
}: RecommendedNextStepCardProps) {
    const name = childName ?? 'your child';
    const focusNames = focusSkills.map((skill) => skill.skill_name);
    const focusLabel =
        focusNames.length === 0
            ? null
            : focusNames.length === 1
              ? focusNames[0]
              : `${focusNames.slice(0, -1).join(', ')} & ${focusNames.at(-1)}`;

    const primaryGame = recommendedGames.find(
        (game) => game.route_path !== null && game.route_path !== '',
    );

    return (
        <section className="rounded-2xl border-2 border-duo-green/40 bg-duo-greenlight p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6 dark:border-duo-green/30 dark:bg-duo-green/10 dark:shadow-none">
            <div className="mb-4 flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl border-2 border-duo-green/30 bg-white shadow-[0_2px_0_var(--color-duo-shadow)] dark:border-duo-green/40 dark:bg-zinc-900 dark:shadow-none">
                    <Target
                        className="size-5 text-duo-green"
                        strokeWidth={2.5}
                    />
                </span>
                <div>
                    <h2 className="text-xl font-black text-duo-darkgreen dark:text-duo-green">
                        Recommended for {name}
                    </h2>
                    <p className="text-sm font-bold text-duo-darkgreen/80 dark:text-duo-green/80">
                        Clear next step based on recent progress
                    </p>
                </div>
            </div>

            {focusLabel ? (
                <>
                    <p className="text-lg font-black text-duo-text dark:text-white">
                        Practice {focusLabel}
                    </p>
                    <p className="mt-1 text-sm font-bold text-duo-textlight dark:text-zinc-400">
                        {focusSkills
                            .map((skill) =>
                                skill.change_from_baseline === 0
                                    ? `${skill.skill_name} hasn't shown measurable progress yet.`
                                    : skill.change_from_baseline < 0
                                      ? `${skill.skill_name} could use a little extra attention.`
                                      : `${skill.skill_name} is improving, but still a good focus area.`,
                            )
                            .join(' ')}
                    </p>
                </>
            ) : (
                <p className="text-sm font-bold text-duo-textlight dark:text-zinc-400">
                    Once skills are tracked, we'll recommend the best next focus
                    area here.
                </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-black text-duo-darkgreen dark:text-duo-green">
                <span className="rounded-full border border-duo-green/30 bg-white px-3 py-1.5 dark:border-duo-green/40 dark:bg-zinc-900">
                    3 games this week
                </span>
                <span className="rounded-full border border-duo-green/30 bg-white px-3 py-1.5 dark:border-duo-green/40 dark:bg-zinc-900">
                    10–15 minutes each
                </span>
            </div>

            {recommendedGames.length > 0 ? (
                <div className="mt-5 space-y-3">
                    <p className="text-xs font-black tracking-wide text-duo-darkgreen uppercase dark:text-duo-green">
                        Try these games
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {recommendedGames.map((game) =>
                            game.route_path ? (
                                <Link
                                    key={game.id}
                                    href={gamesShow.url(game.route_path)}
                                    prefetch
                                    className="inline-flex items-center gap-2 rounded-xl border-2 border-duo-border bg-white px-3 py-2 text-sm font-bold text-duo-text shadow-[0_2px_0_var(--color-duo-shadow)] transition-all hover:-translate-y-0.5 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:shadow-none"
                                >
                                    <Gamepad2 className="size-4 text-duo-green" />
                                    {game.name}
                                </Link>
                            ) : (
                                <span
                                    key={game.id}
                                    className="inline-flex items-center gap-2 rounded-xl border-2 border-duo-border bg-white px-3 py-2 text-sm font-bold text-duo-textlight dark:border-zinc-700 dark:bg-zinc-900"
                                >
                                    <Gamepad2 className="size-4" />
                                    {game.name}
                                </span>
                            ),
                        )}
                    </div>
                </div>
            ) : (
                <p className="mt-4 rounded-xl border border-dashed border-duo-green/40 bg-white/70 px-4 py-3 text-sm font-medium text-duo-darkgreen/80 dark:border-duo-green/30 dark:bg-zinc-900/60 dark:text-duo-green/80">
                    No recommended games in the queue yet. Visit the kids
                    dashboard to start playing.
                </p>
            )}

            <div className="mt-5">
                <Link
                    href={
                        primaryGame?.route_path
                            ? gamesShow.url(primaryGame.route_path)
                            : dashboard.url()
                    }
                    prefetch
                    className="btn-duo-green inline-flex"
                >
                    Start recommended games
                    <ArrowRight className="size-4" />
                </Link>
            </div>
        </section>
    );
}
