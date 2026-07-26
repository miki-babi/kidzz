import { Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown, History, Star } from 'lucide-react';
import { useState } from 'react';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { formatDate, formatDelta, formatDuration } from '@/lib/formatters';
import { results as gameResults, show as gamesShow } from '@/routes/games';
import type { GameSessionTimelineEntry, TimelineEntry } from '@/types/parents';

type RecentActivityCardProps = {
    childName: string | null;
    timeline: TimelineEntry[];
};

function SessionCard({
    entry,
    childName,
}: {
    entry: GameSessionTimelineEntry;
    childName: string | null;
}) {
    const [open, setOpen] = useState(false);
    const positiveChanges = entry.skill_changes.filter(
        (change) => change.delta > 0,
    );
    const highlighted = positiveChanges.slice(0, 2);
    const name = childName ?? 'Your child';

    return (
        <article className="rounded-2xl border-2 border-duo-border bg-duo-bg p-4 sm:p-5 dark:border-zinc-700 dark:bg-zinc-800/60">
            <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <p className="text-base font-black text-duo-text sm:text-lg dark:text-white">
                        {entry.game_name}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-duo-textlight sm:text-sm dark:text-zinc-400">
                        {formatDate(entry.occurred_at, 'Unknown date')} ·{' '}
                        {formatDuration(entry.duration)}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {entry.session_score !== null && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-duo-yellowlight px-2.5 py-1 text-xs font-black text-duo-orange dark:bg-duo-orange/20">
                            {entry.session_score}%
                            <Star className="size-3 fill-current" />
                        </span>
                    )}
                    {entry.net_change !== 0 && (
                        <span
                            className={`rounded-full px-2.5 py-1 text-xs font-black ${
                                entry.net_change > 0
                                    ? 'bg-duo-greenlight text-duo-darkgreen dark:bg-duo-green/20 dark:text-duo-green'
                                    : 'bg-duo-redlight text-duo-darkred dark:bg-duo-red/20 dark:text-duo-red'
                            }`}
                        >
                            {formatDelta(entry.net_change)} pts
                        </span>
                    )}
                </div>
            </div>

            {highlighted.length > 0 ? (
                <div className="mb-3">
                    <p className="mb-2 text-sm font-bold text-duo-text dark:text-zinc-200">
                        {name} improved:
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {highlighted.map((change) => (
                            <span
                                key={`${change.skill_id}-${change.event_type}`}
                                className="rounded-full border border-duo-green/30 bg-white px-3 py-1.5 text-xs font-bold text-duo-darkgreen dark:border-duo-green/40 dark:bg-zinc-900 dark:text-duo-green"
                            >
                                {change.skill_name} {change.score_before} →{' '}
                                {change.score_after} ↑
                            </span>
                        ))}
                    </div>
                    {entry.net_change > 0 && (
                        <p className="mt-2 text-sm font-bold text-duo-green dark:text-duo-green">
                            Great job!
                        </p>
                    )}
                </div>
            ) : (
                <p className="mb-3 text-sm font-medium text-duo-textlight dark:text-zinc-400">
                    Practice session completed.
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                {entry.game_route && (
                    <Link
                        href={gamesShow.url(entry.game_route)}
                        prefetch
                        className="inline-flex items-center gap-1 text-sm font-bold text-duo-blue hover:text-duo-darkblue"
                    >
                        View game
                        <ArrowRight className="size-3.5" />
                    </Link>
                )}

                {entry.skill_changes.length > 0 && (
                    <Collapsible open={open} onOpenChange={setOpen}>
                        <CollapsibleTrigger className="inline-flex items-center gap-1 text-sm font-bold text-duo-textlight transition-colors hover:text-duo-text focus-visible:ring-2 focus-visible:ring-duo-blue focus-visible:outline-none dark:text-zinc-400 dark:hover:text-zinc-200">
                            View {entry.skill_changes.length} skill change
                            {entry.skill_changes.length === 1 ? '' : 's'}
                            <ChevronDown
                                className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`}
                            />
                        </CollapsibleTrigger>
                        <CollapsibleContent className="mt-3">
                            <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                {entry.skill_changes.map((change) => (
                                    <li
                                        key={`${change.skill_id}-${change.event_type}-detail`}
                                        className="flex items-center justify-between gap-3 rounded-xl border border-duo-border/70 bg-white px-3 py-2.5 dark:border-zinc-700 dark:bg-zinc-900"
                                    >
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold text-duo-text dark:text-zinc-100">
                                                {change.skill_name}
                                            </p>
                                            <p className="text-xs font-medium text-duo-textlight dark:text-zinc-400">
                                                {change.score_before} →{' '}
                                                {change.score_after}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-black ${
                                                change.delta > 0
                                                    ? 'bg-duo-greenlight text-duo-darkgreen dark:bg-duo-green/20 dark:text-duo-green'
                                                    : change.delta < 0
                                                      ? 'bg-duo-redlight text-duo-darkred dark:bg-duo-red/20 dark:text-duo-red'
                                                      : 'bg-duo-surface text-duo-textlight dark:bg-zinc-800 dark:text-zinc-400'
                                            }`}
                                        >
                                            {formatDelta(change.delta)}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </CollapsibleContent>
                    </Collapsible>
                )}
            </div>
        </article>
    );
}

export function RecentActivityCard({
    childName,
    timeline,
}: RecentActivityCardProps) {
    const sessions = timeline.filter(
        (entry): entry is GameSessionTimelineEntry =>
            entry.type === 'game_session',
    );
    const visibleSessions = sessions.slice(0, 4);

    return (
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-none">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-10 items-center justify-center rounded-xl border-2 border-duo-border bg-[#F3E8FF] shadow-[0_2px_0_var(--color-duo-shadow)] dark:border-zinc-700 dark:bg-duo-purple/15 dark:shadow-none">
                        <History
                            className="size-5 text-duo-purple"
                            strokeWidth={2.5}
                        />
                    </span>
                    <div>
                        <h2 className="text-xl font-black text-duo-text dark:text-white">
                            Recent Activity
                        </h2>
                        <p className="text-sm font-bold text-duo-textlight dark:text-zinc-400">
                            Latest games and skill wins
                        </p>
                    </div>
                </div>
                <Link
                    href={gameResults.url()}
                    prefetch
                    className="inline-flex items-center gap-1 text-sm font-bold text-duo-blue hover:text-duo-darkblue"
                >
                    View all games
                    <ArrowRight className="size-3.5" />
                </Link>
            </div>

            {visibleSessions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-duo-border bg-duo-surface px-4 py-8 text-center text-sm font-medium text-duo-textlight dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                    Play games to build a recent activity history.
                </p>
            ) : (
                <div className="space-y-4">
                    {visibleSessions.map((entry) => (
                        <SessionCard
                            key={`session-${entry.game_id}-${entry.occurred_at}`}
                            entry={entry}
                            childName={childName}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}
