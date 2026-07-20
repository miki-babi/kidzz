import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { formatDate, formatDelta, formatDuration } from '@/lib/formatters';

export interface SkillChange {
    skill_id: number;
    skill_name: string | null;
    event_type: 'award' | 'regression';
    score_before: number;
    score_after: number;
    delta: number;
}

export interface PlayHistoryEntry {
    id: number;
    played_at: string;
    duration: number;
    session_score: number | null;
    hint_count: number;
    retry_count: number;
    regression_applied: number;
    skill_changes: SkillChange[];
}

interface PlayHistorySectionProps {
    history: PlayHistoryEntry[];
}

export function PlayHistorySection({ history }: PlayHistorySectionProps) {
    const [expanded, setExpanded] = useState(false);

    if (history.length === 0) {
        return null;
    }

    return (
        <div className="border-t-2 border-duo-border bg-duo-surface">
            <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-bold text-duo-textlight transition-colors hover:bg-duo-bg"
            >
                <span>Play History ({history.length})</span>
                {expanded ? (
                    <ChevronUp className="size-4" />
                ) : (
                    <ChevronDown className="size-4" />
                )}
            </button>

            {expanded && (
                <div className="space-y-3 px-5 pb-5">
                    {history.map((entry) => (
                        <div
                            key={entry.id}
                            className="rounded-2xl border-2 border-duo-border bg-white p-4"
                        >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-bold text-duo-text">
                                    {formatDate(entry.played_at)}
                                </span>
                                <div className="flex flex-wrap gap-2 text-xs font-semibold text-duo-textlight">
                                    {entry.session_score !== null && (
                                        <span className="rounded-full bg-duo-yellowlight px-2 py-1 text-duo-orange">
                                            Score {entry.session_score}
                                        </span>
                                    )}
                                    <span className="rounded-full bg-duo-surface px-2 py-1">
                                        {formatDuration(entry.duration)}
                                    </span>
                                    {entry.hint_count > 0 && (
                                        <span className="rounded-full bg-[#E8F4FD] px-2 py-1 text-duo-blue">
                                            {entry.hint_count} hint
                                            {entry.hint_count !== 1 ? 's' : ''}
                                        </span>
                                    )}
                                    {entry.retry_count > 0 && (
                                        <span className="rounded-full bg-duo-yellowlight px-2 py-1 text-duo-orange">
                                            {entry.retry_count} retr
                                            {entry.retry_count !== 1
                                                ? 'ies'
                                                : 'y'}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {entry.skill_changes.length > 0 ? (
                                <ul className="space-y-2">
                                    {entry.skill_changes.map((change) => (
                                        <li
                                            key={`${entry.id}-${change.skill_id}-${change.event_type}`}
                                            className="flex items-center justify-between gap-3 rounded-xl bg-duo-surface px-3 py-2"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-bold text-duo-text">
                                                    {change.skill_name ??
                                                        `Skill #${change.skill_id}`}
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
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
