import { History } from 'lucide-react';
import { formatDate, formatDelta, formatDuration } from '@/lib/formatters';
import type { GameSessionTimelineEntry, TimelineEntry } from '@/types/parents';

export function ProgressTimeline({ timeline }: { timeline: TimelineEntry[] }) {
    const sessionEntries = timeline.filter(
        (entry): entry is GameSessionTimelineEntry =>
            entry.type === 'game_session',
    );

    return (
        <section className="rounded-2xl border-2 border-duo-border bg-white p-5 shadow-[0_4px_0_var(--color-duo-shadow)] sm:p-6">
            <div className="mb-5 flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl border-2 border-duo-border bg-[#F3E8FF] shadow-[0_2px_0_var(--color-duo-shadow)]">
                    <History
                        className="size-5 text-duo-purple"
                        strokeWidth={2.5}
                    />
                </span>
                <div>
                    <h2 className="text-xl font-black text-duo-text">
                        Progress Story
                    </h2>
                    <p className="text-sm font-bold text-duo-textlight">
                        Recent play sessions and skill changes
                    </p>
                </div>
            </div>

            {sessionEntries.length === 0 ? (
                <p className="rounded-xl border border-dashed border-duo-border bg-duo-surface px-4 py-8 text-center text-sm font-medium text-duo-textlight">
                    Play games to build a progress history.
                </p>
            ) : (
                <div className="space-y-4">
                    {sessionEntries.map((entry) => (
                        <article
                            key={`session-${entry.game_id}-${entry.occurred_at}`}
                            className="rounded-2xl border-2 border-duo-border bg-duo-bg p-4 sm:p-5"
                        >
                            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <p className="text-base font-black text-duo-text sm:text-lg">
                                        {entry.game_name}
                                    </p>
                                    <p className="mt-0.5 text-xs font-bold text-duo-textlight sm:text-sm">
                                        {formatDate(
                                            entry.occurred_at,
                                            'Unknown date',
                                        )}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {entry.session_score !== null && (
                                        <span className="rounded-full bg-duo-yellowlight px-2.5 py-1 text-xs font-black text-duo-orange">
                                            Score {entry.session_score}
                                        </span>
                                    )}
                                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-duo-textlight shadow-[0_1px_0_var(--color-duo-shadow)]">
                                        {formatDuration(entry.duration)}
                                    </span>
                                </div>
                            </div>

                            <div className="mb-4 flex flex-wrap gap-2 text-xs font-bold">
                                {entry.total_awarded > 0 && (
                                    <span className="rounded-full bg-duo-greenlight px-2.5 py-1 text-duo-darkgreen">
                                        +{entry.total_awarded} awarded
                                    </span>
                                )}
                                {entry.total_regressed > 0 && (
                                    <span className="rounded-full bg-duo-redlight px-2.5 py-1 text-duo-darkred">
                                        -{entry.total_regressed} regressed
                                    </span>
                                )}
                                <span
                                    className={`rounded-full px-2.5 py-1 ${
                                        entry.net_change >= 0
                                            ? 'bg-duo-greenlight text-duo-darkgreen'
                                            : 'bg-duo-redlight text-duo-darkred'
                                    }`}
                                >
                                    Net {formatDelta(entry.net_change)}
                                </span>
                                {entry.hint_count > 0 && (
                                    <span className="rounded-full bg-[#E8F4FD] px-2.5 py-1 text-duo-blue">
                                        {entry.hint_count} hint
                                        {entry.hint_count !== 1 ? 's' : ''}
                                    </span>
                                )}
                                {entry.retry_count > 0 && (
                                    <span className="rounded-full bg-duo-yellowlight px-2.5 py-1 text-duo-orange">
                                        {entry.retry_count} retr
                                        {entry.retry_count !== 1 ? 'ies' : 'y'}
                                    </span>
                                )}
                                {entry.regression_applied > 0 && (
                                    <span className="rounded-full bg-[#F3E8FF] px-2.5 py-1 text-duo-purple">
                                        Regression ×{entry.regression_applied}
                                    </span>
                                )}
                            </div>

                            {entry.skill_changes.length > 0 ? (
                                <ul className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                    {entry.skill_changes.map((change) => (
                                        <li
                                            key={`${change.skill_id}-${change.event_type}`}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-duo-border/70 bg-white px-3 py-2.5"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-bold text-duo-text">
                                                    {change.skill_name}
                                                </p>
                                                <p className="text-xs font-medium text-duo-textlight">
                                                    {change.score_before} →{' '}
                                                    {change.score_after}
                                                </p>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-black ${
                                                    change.delta > 0
                                                        ? 'bg-duo-greenlight text-duo-darkgreen'
                                                        : change.delta < 0
                                                          ? 'bg-duo-redlight text-duo-darkred'
                                                          : 'bg-duo-surface text-duo-textlight'
                                                }`}
                                            >
                                                {formatDelta(change.delta)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-xs font-medium text-duo-textlight">
                                    No skill score changes recorded.
                                </p>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
