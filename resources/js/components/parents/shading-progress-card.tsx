import { Brush, CheckCircle2, Palette, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ShadingSummary } from '@/types/parents';

type ShadingProgressCardProps = {
    summary: ShadingSummary;
};

const percent = new Intl.NumberFormat(undefined, {
    style: 'percent',
    maximumFractionDigits: 0,
});

export function ShadingProgressCard({ summary }: ShadingProgressCardProps) {
    if (summary.attempts === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Brush className="size-5 text-violet-500" />
                        Shading progress
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                    Shading activity will appear here after the first game.
                </CardContent>
            </Card>
        );
    }

    const metrics = [
        {
            label: 'Games completed',
            value: percent.format(summary.completion_rate),
            icon: CheckCircle2,
            color: 'text-emerald-500',
        },
        {
            label: 'Area covered',
            value: percent.format(summary.average_coverage),
            icon: Brush,
            color: 'text-violet-500',
        },
        {
            label: 'Color accuracy',
            value: percent.format(summary.average_color_accuracy),
            icon: Palette,
            color: 'text-pink-500',
        },
        {
            label: 'Boundary control',
            value: percent.format(summary.boundary_control),
            icon: ShieldCheck,
            color: 'text-sky-500',
        },
    ];

    return (
        <Card>
            <CardHeader className="flex-row items-center justify-between gap-4">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <Brush className="size-5 text-violet-500" />
                        Shading progress
                    </CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {summary.attempts} attempts · average{' '}
                        {summary.average_checks.toFixed(1)} checks
                    </p>
                </div>
                {summary.target_level && (
                    <div className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-950 dark:text-violet-200">
                        Next level {summary.target_level}
                    </div>
                )}
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {metrics.map(({ label, value, icon: Icon, color }) => (
                        <div
                            key={label}
                            className="rounded-xl border border-border bg-muted/30 p-3"
                        >
                            <Icon className={`size-5 ${color}`} />
                            <div className="mt-2 text-lg font-bold">
                                {value}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {label}
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                    Trend:{' '}
                    <span className="font-medium text-foreground">
                        {summary.trend.replaceAll('_', ' ')}
                    </span>
                    {summary.profile_score !== null &&
                        ` · profile ${Math.round(summary.profile_score)}/100`}
                </p>
            </CardContent>
        </Card>
    );
}
