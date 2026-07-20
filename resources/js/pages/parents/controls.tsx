import { Head, useForm } from '@inertiajs/react';
import { Clock, Plus, Shield, Trash2 } from 'lucide-react';
import ParentalControlsController from '@/actions/App/Http/Controllers/ParentalControlsController';
import InputError from '@/components/input-error';
import { ParentsPageHeader } from '@/components/parents/parents-page-header';
import { ParentsPageShell } from '@/components/parents/parents-page-shell';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type {
    ParentalControlsFormData,
    PlayAccess,
    ScheduleWindow,
} from '@/types/play-access';

type ParentsControlsProps = {
    controls: ParentalControlsFormData;
    play_access: PlayAccess;
    child_name: string | null;
};

const MAX_WINDOWS = 5;

function defaultWindow(): ScheduleWindow {
    return { start: '16:00', end: '19:00' };
}

export default function ParentsControls({
    controls,
    play_access,
    child_name,
}: ParentsControlsProps) {
    const { data, setData, put, processing, errors } = useForm({
        schedule_enabled: controls.schedule_enabled,
        schedule_windows:
            controls.schedule_windows.length > 0
                ? controls.schedule_windows
                : [defaultWindow()],
        daily_limit_enabled: controls.daily_limit_enabled,
        daily_limit_minutes: controls.daily_limit_minutes,
        timezone: controls.timezone,
    });

    const usedMinutes = Math.floor(play_access.used_seconds_today / 60);

    function submit(event: React.FormEvent) {
        event.preventDefault();
        put(ParentalControlsController.update.url(), {
            preserveScroll: true,
        });
    }

    function updateWindow(
        index: number,
        field: keyof ScheduleWindow,
        value: string,
    ) {
        setData(
            'schedule_windows',
            data.schedule_windows.map((window, windowIndex) =>
                windowIndex === index
                    ? { ...window, [field]: value }
                    : window,
            ),
        );
    }

    function addWindow() {
        if (data.schedule_windows.length >= MAX_WINDOWS) {
            return;
        }

        setData('schedule_windows', [
            ...data.schedule_windows,
            defaultWindow(),
        ]);
    }

    function removeWindow(index: number) {
        if (data.schedule_windows.length <= 1) {
            return;
        }

        setData(
            'schedule_windows',
            data.schedule_windows.filter(
                (_, windowIndex) => windowIndex !== index,
            ),
        );
    }

    return (
        <>
            <Head title="Parental Controls" />

            <ParentsPageShell>
                <ParentsPageHeader
                    title="Parental Controls"
                    subtitle={
                        child_name
                            ? `Set play schedule and limits for ${child_name}`
                            : 'Set daily play schedule and time limits'
                    }
                    active="controls"
                />

                <div className="rounded-2xl border-2 border-duo-yellow bg-duo-yellowlight px-4 py-3 shadow-[0_2px_0_var(--color-duo-darkyellow)]">
                    <p className="text-sm font-bold text-duo-text">
                        Today&apos;s play so far:{' '}
                        <span className="font-black">{usedMinutes} min</span>
                        {play_access.daily_limit_enabled &&
                            play_access.daily_limit_minutes !== null && (
                                <>
                                    {' '}
                                    of {play_access.daily_limit_minutes} min
                                </>
                            )}
                    </p>
                    {!play_access.allowed && (
                        <p className="mt-1 text-xs font-semibold text-duo-textlight">
                            Play is currently blocked for kids.
                        </p>
                    )}
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <section className="space-y-4 rounded-2xl border-2 border-duo-border bg-white p-6 shadow-[0_4px_0_var(--color-duo-shadow)]">
                        <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F4FD] text-duo-blue">
                                <Clock className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="text-xl font-black text-duo-text">
                                    Daily play windows
                                </h2>
                                <p className="mt-0.5 text-sm font-bold text-duo-textlight">
                                    Kids can start games during any of these
                                    time ranges.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="schedule_enabled"
                                    checked={data.schedule_enabled}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'schedule_enabled',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="schedule_enabled"
                                    className="font-bold text-duo-text"
                                >
                                    Enable daily schedule
                                </Label>
                            </div>
                            <button
                                type="button"
                                onClick={addWindow}
                                disabled={
                                    !data.schedule_enabled ||
                                    data.schedule_windows.length >= MAX_WINDOWS
                                }
                                className="btn-duo-outline disabled:pointer-events-none disabled:opacity-40"
                            >
                                <Plus className="size-4" />
                                Add window
                            </button>
                        </div>
                        <InputError message={errors.schedule_enabled} />
                        <InputError message={errors.schedule_windows} />

                        <div className="space-y-3">
                            {data.schedule_windows.map((window, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border-2 border-duo-border bg-duo-surface p-3"
                                >
                                    <div className="mb-2 flex items-center justify-end gap-2">
                                        {data.schedule_windows.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeWindow(index)
                                                }
                                                disabled={
                                                    !data.schedule_enabled
                                                }
                                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-duo-red transition-colors hover:bg-duo-redlight disabled:opacity-40"
                                            >
                                                <Trash2 className="size-3.5" />
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor={`schedule_windows_${index}_start`}
                                                className="font-bold text-duo-text"
                                            >
                                                Start time
                                            </Label>
                                            <Input
                                                id={`schedule_windows_${index}_start`}
                                                type="time"
                                                value={window.start}
                                                onChange={(event) =>
                                                    updateWindow(
                                                        index,
                                                        'start',
                                                        event.target.value,
                                                    )
                                                }
                                                disabled={
                                                    !data.schedule_enabled
                                                }
                                            />
                                            <InputError
                                                message={
                                                    errors[
                                                        `schedule_windows.${index}.start`
                                                    ]
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor={`schedule_windows_${index}_end`}
                                                className="font-bold text-duo-text"
                                            >
                                                End time
                                            </Label>
                                            <Input
                                                id={`schedule_windows_${index}_end`}
                                                type="time"
                                                value={window.end}
                                                onChange={(event) =>
                                                    updateWindow(
                                                        index,
                                                        'end',
                                                        event.target.value,
                                                    )
                                                }
                                                disabled={
                                                    !data.schedule_enabled
                                                }
                                            />
                                            <InputError
                                                message={
                                                    errors[
                                                        `schedule_windows.${index}.end`
                                                    ]
                                                }
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="space-y-4 rounded-2xl border-2 border-duo-border bg-white p-6 shadow-[0_4px_0_var(--color-duo-shadow)]">
                        <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-duo-purple">
                                <Shield className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="text-xl font-black text-duo-text">
                                    Daily time limit
                                </h2>
                                <p className="mt-0.5 text-sm font-bold text-duo-textlight">
                                    Cap total play time each day.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <Checkbox
                                id="daily_limit_enabled"
                                checked={data.daily_limit_enabled}
                                onCheckedChange={(checked) =>
                                    setData(
                                        'daily_limit_enabled',
                                        checked === true,
                                    )
                                }
                            />
                            <Label
                                htmlFor="daily_limit_enabled"
                                className="font-bold text-duo-text"
                            >
                                Enable daily time limit
                            </Label>
                        </div>
                        <InputError message={errors.daily_limit_enabled} />

                        <div className="grid gap-2 sm:max-w-xs">
                            <Label
                                htmlFor="daily_limit_minutes"
                                className="font-bold text-duo-text"
                            >
                                Minutes per day
                            </Label>
                            <Input
                                id="daily_limit_minutes"
                                type="number"
                                min={1}
                                max={240}
                                value={data.daily_limit_minutes}
                                onChange={(event) =>
                                    setData(
                                        'daily_limit_minutes',
                                        Number(event.target.value),
                                    )
                                }
                                disabled={!data.daily_limit_enabled}
                            />
                            <InputError
                                message={errors.daily_limit_minutes}
                            />
                        </div>
                    </section>

                    <InputError message={errors.timezone} />

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="btn-duo-green disabled:pointer-events-none disabled:opacity-60"
                        >
                            Save controls
                        </button>
                    </div>
                </form>
            </ParentsPageShell>
        </>
    );
}
