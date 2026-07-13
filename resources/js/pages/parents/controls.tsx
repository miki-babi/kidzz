import { Head, Link, useForm } from '@inertiajs/react';
import { BarChart3, Clock, Plus, Shield, Trash2 } from 'lucide-react';
import ParentalControlsController from '@/actions/App/Http/Controllers/ParentalControlsController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { index as parentsIndex } from '@/routes/parents';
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

            <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-2 pb-8">
                <div className="flex flex-col gap-4 border-b-2 border-duo-border pb-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h1 className="text-4xl font-black tracking-tight text-duo-text">
                            Parental Controls
                        </h1>
                        <p className="mt-1 text-sm font-bold text-duo-textlight">
                            {child_name
                                ? `Set play schedule and limits for ${child_name}`
                                : 'Set daily play schedule and time limits'}
                        </p>
                    </div>

                    <Link
                        href={parentsIndex.url()}
                        prefetch
                        className="inline-flex items-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#777777] shadow-[0_2px_0_#C4C4C4] transition-all hover:border-[#1CB0F6] hover:text-[#1CB0F6] active:translate-y-0.5 active:shadow-none"
                    >
                        <BarChart3 className="size-4" />
                        Progress report
                    </Link>
                </div>

                <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#FFF3C7] px-4 py-3 shadow-[0_2px_0_#C4C4C4]">
                    <p className="text-sm font-bold text-[#3C3C3C]">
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
                        <p className="mt-1 text-xs font-semibold text-[#777777]">
                            Play is currently blocked for kids.
                        </p>
                    )}
                </div>

                <form onSubmit={submit} className="space-y-6">
                    <section className="space-y-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_2px_0_#C4C4C4]">
                        <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F4FD] text-[#1CB0F6]">
                                <Clock className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="text-lg font-black text-[#3C3C3C]">
                                    Daily play windows
                                </h2>
                                <p className="mt-0.5 text-sm font-medium text-[#777777]">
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
                                    className="font-bold text-[#3C3C3C]"
                                >
                                    Enable daily schedule
                                </Label>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={addWindow}
                                disabled={
                                    !data.schedule_enabled ||
                                    data.schedule_windows.length >= MAX_WINDOWS
                                }
                                className="rounded-xl font-bold"
                            >
                                <Plus className="size-4" />
                                Add window
                            </Button>
                        </div>
                        <InputError message={errors.schedule_enabled} />
                        <InputError message={errors.schedule_windows} />

                        <div className="space-y-3">
                            {data.schedule_windows.map((window, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border-2 border-[#F0F0F0] bg-[#FAFAFA] p-3"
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
                                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-[#FF4B4B] transition-colors hover:bg-[#FFE5E5] disabled:opacity-40"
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

                    <section className="space-y-4 rounded-2xl border-2 border-[#E5E5E5] bg-white p-5 shadow-[0_2px_0_#C4C4C4]">
                        <div className="flex items-start gap-3">
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E8FF] text-[#A78BFA]">
                                <Shield className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <h2 className="text-lg font-black text-[#3C3C3C]">
                                    Daily time limit
                                </h2>
                                <p className="mt-0.5 text-sm font-medium text-[#777777]">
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
                                className="font-bold text-[#3C3C3C]"
                            >
                                Enable daily time limit
                            </Label>
                        </div>
                        <InputError message={errors.daily_limit_enabled} />

                        <div className="grid gap-2 sm:max-w-xs">
                            <Label htmlFor="daily_limit_minutes">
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
                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl px-6 font-bold"
                        >
                            Save controls
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}
