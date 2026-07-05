import { Award, BarChart3, BookOpen, Target } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const weekBars = [
    { day: 'Mon', val: 60, color: 'var(--color-duo-green)' },
    { day: 'Tue', val: 75, color: 'var(--color-duo-green)' },
    { day: 'Wed', val: 45, color: 'var(--color-duo-yellow)' },
    { day: 'Thu', val: 80, color: 'var(--color-duo-green)' },
    { day: 'Fri', val: 90, color: 'var(--color-duo-blue)' },
    { day: 'Sat', val: 70, color: 'var(--color-duo-green)' },
    { day: 'Sun', val: 85, color: 'var(--color-duo-purple)' },
];

export function ProgressTrackingSection() {
    const { t } = useTranslation();

    return (
        <section className="bg-white px-6 py-20 lg:px-8 dark:bg-zinc-950">
            <div className="mx-auto max-w-7xl">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                    <div className="space-y-6 text-left lg:col-span-5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-duo-blue/10 px-4 py-2 text-xs font-extrabold tracking-wider text-duo-blue uppercase">
                            <BarChart3 className="h-4 w-4" /> {t('analytics_tag')}
                        </div>

                        <h2 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-duo-text sm:text-5xl dark:text-white">
                            {t('feature_data_title')}
                        </h2>

                        <p className="text-lg leading-relaxed font-medium text-duo-textlight dark:text-zinc-400">
                            {t('feature_data_body')}
                        </p>
                    </div>

                    <div className="lg:col-span-7">
                        <div className="card-duo p-6 shadow-md">
                            <div className="mb-5 flex flex-col justify-between gap-4 border-b border-duo-border pb-5 sm:flex-row sm:items-center dark:border-zinc-800">
                                <div className="flex items-center gap-3">
                                    <img
                                        src="/asset/maskot/maskot_head.png"
                                        alt="Mascot"
                                        className="flex h-10 w-10 items-center justify-center rounded-full"
                                    />
                                    <div>
                                        <h3 className="text-base font-extrabold text-duo-text dark:text-zinc-200">
                                            Yonas M.
                                        </h3>
                                        <p className="text-[11px] font-bold tracking-wider text-duo-textlight uppercase">
                                            Daily Progress
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2 text-xs font-bold">
                                    <span className="inline-flex items-center gap-1 rounded-full bg-duo-yellow px-3 py-1.5 text-duo-text">
                                        🔥 7-Day Streak
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-full bg-duo-purple px-3 py-1.5 text-white">
                                        ⭐ 1,240 XP
                                    </span>
                                </div>
                            </div>

                            <div className="mb-6 space-y-5">
                                <ProgressRow
                                    icon={Target}
                                    label="Focus Duration"
                                    value="42 min"
                                    width="70%"
                                    color="bg-duo-green"
                                    iconColor="text-duo-green"
                                    valueColor="text-duo-green"
                                />
                                <ProgressRow
                                    icon={Award}
                                    label="Task Accuracy"
                                    value="94.8%"
                                    width="95%"
                                    color="bg-duo-blue"
                                    iconColor="text-duo-blue"
                                    valueColor="text-duo-blue"
                                />
                                <ProgressRow
                                    icon={BookOpen}
                                    label="Skills Mastered"
                                    value="12/20"
                                    width="60%"
                                    color="bg-duo-purple"
                                    iconColor="text-duo-purple"
                                    valueColor="text-duo-purple"
                                />
                            </div>

                            <div className="rounded-2xl bg-duo-surface p-4 dark:bg-zinc-900">
                                <div className="mb-3 flex items-center justify-between">
                                    <span className="text-xs font-extrabold text-duo-text dark:text-zinc-300">
                                        This Week
                                    </span>
                                    <span className="text-[10px] font-bold text-duo-textlight">
                                        ▲ 12% improvement
                                    </span>
                                </div>
                                <div className="flex h-20 items-end gap-2">
                                    {weekBars.map((item) => (
                                        <div
                                            key={item.day}
                                            className="flex flex-1 flex-col items-center gap-1"
                                        >
                                            <div
                                                className="w-full rounded-lg transition-all"
                                                style={{
                                                    height: `${item.val}%`,
                                                    backgroundColor: item.color,
                                                }}
                                            />
                                            <span className="text-[9px] font-bold text-duo-textlight">
                                                {item.day}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

function ProgressRow({
    icon: Icon,
    label,
    value,
    width,
    color,
    iconColor,
    valueColor,
}: {
    icon: typeof Target;
    label: string;
    value: string;
    width: string;
    color: string;
    iconColor: string;
    valueColor: string;
}) {
    return (
        <div>
            <div className="mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold text-duo-text dark:text-zinc-300">
                    <Icon className={`h-3.5 w-3.5 ${iconColor}`} /> {label}
                </span>
                <span className={`text-xs font-black ${valueColor}`}>
                    {value}
                </span>
            </div>
            <div className="progress-duo">
                <div className={color} style={{ width }} />
            </div>
        </div>
    );
}
