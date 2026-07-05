import { History } from 'lucide-react';
import { formatDate, formatDelta, formatDuration } from '@/lib/formatters';
import type {
    GameSessionTimelineEntry,
    TimelineEntry,
} from '@/types/parents';

export function ProgressTimeline({ timeline }: { timeline: TimelineEntry[] }) {
    const sessionEntries = timeline.filter(
        (entry): entry is GameSessionTimelineEntry =>
            entry.type === 'game_session',
    );

    return (
        <div className="rounded-2xl border-2 border-duo-border bg-white p-6 shadow-[0_4px_0_var(--color-duo-shadow)]">
            <div className="mb-4 flex items-center gap-2">
                <History className="h-5 w-5 text-purple-400" />
                <h2 className="text-xl font-black text-duo-text">
                    Progress Story
                </h2>
            </div>

            {sessionEntries.length === 0 ? (
                <p className="text-sm font-medium text-duo-textlight">
                    Play games to build a progress history.
                </p>
            ) : (
                <div className="space-y-4">
                    {sessionEntries.map((entry) => (
                        <div
                            key={`session-${entry.game_id}-${entry.occurred_at}`}
                            className="rounded-2xl border-2 border-duo-border bg-duo-bg p-4"
                        >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-sm font-black text-duo-text">
                                        {entry.game_name}
                                    </p>
                                    <p className="text-xs font-bold text-duo-textlight">
                                        {formatDate(
                                            entry.occurred_at,
                                            'Unknown date',
                                        )}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {entry.session_score !== null && (
                                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-black text-amber-700">
                                            Score {entry.session_score}
                                        </span>
                                    )}
                                    <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-xs font-bold text-neutral-600">
                                        {formatDuration(entry.duration)}
                                    </span>
                                </div>
                            </div>

                            <div className="mb-3 flex flex-wrap gap-2 text-xs font-bold">
                                {entry.total_awarded > 0 && (
                                    <span className="rounded-full bg-green-100 px-2.5 py-1 text-green-700">
                                        +{entry.total_awarded} awarded
                                    </span>
                                )}
                                {entry.total_regressed > 0 && (
                                    <span className="rounded-full bg-red-100 px-2.5 py-1 text-red-700">
                                        -{entry.total_regressed} regressed
                                    </span>
                                )}
                                <span
                                    className={`rounded-full px-2.5 py-1 ${
                                        entry.net_change >= 0
                                            ? 'bg-green-50 text-green-700'
                                            : 'bg-red-50 text-red-700'
                                    }`}
                                >
                                    Net {formatDelta(entry.net_change)}
                                </span>
                                {entry.hint_count > 0 && (
                                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
                                        {entry.hint_count} hint
                                        {entry.hint_count !== 1 ? 's' : ''}
                                    </span>
                                )}
                                {entry.retry_count > 0 && (
                                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-orange-700">
                                        {entry.retry_count} retr
                                        {entry.retry_count !== 1 ? 'ies' : 'y'}
                                    </span>
                                )}
                                {entry.regression_applied > 0 && (
                                    <span className="rounded-full bg-purple-50 px-2.5 py-1 text-purple-700">
                                        Regression ×{entry.regression_applied}
                                    </span>
                                )}
                            </div>

                            {entry.skill_changes.length > 0 ? (
                                <ul className="space-y-2">
                                    {entry.skill_changes.map((change) => (
                                        <li
                                            key={`${change.skill_id}-${change.event_type}`}
                                            className="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2"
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
                                                        ? 'bg-green-100 text-green-700'
                                                        : change.delta < 0
                                                          ? 'bg-red-100 text-red-700'
                                                          : 'bg-neutral-200 text-neutral-600'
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
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
