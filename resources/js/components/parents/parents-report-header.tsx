import { Link, router } from '@inertiajs/react';
import { Home, LogOut, Shield } from 'lucide-react';
import { dashboard, logout } from '@/routes';
import { edit as parentsControls } from '@/routes/parents/controls';

interface ParentsReportHeaderProps {
    childName: string | null;
}

export function ParentsReportHeader({ childName }: ParentsReportHeaderProps) {
    const handleLogout = () => {
        router.flushAll();
    };

    return (
        <div className="flex flex-col gap-4 border-b-2 border-duo-border pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="text-4xl font-black tracking-tight text-duo-text">
                    {childName ? `${childName}'s Progress` : 'Child Progress'}
                </h1>
                <p className="mt-1 text-sm font-bold text-duo-textlight">
                    Skill journey from initial assessment through game play
                </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                    href={parentsControls.url()}
                    prefetch
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#777777] shadow-[0_2px_0_#C4C4C4] transition-all hover:border-[#CE82FF] hover:text-[#CE82FF] active:translate-y-0.5 active:shadow-none"
                >
                    <Shield className="size-4" />
                    Controls
                </Link>
                <Link
                    href={dashboard.url()}
                    prefetch
                    className="inline-flex items-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#777777] shadow-[0_2px_0_#C4C4C4] transition-all hover:border-[#1CB0F6] hover:text-[#1CB0F6] active:translate-y-0.5 active:shadow-none"
                >
                    <Home className="size-4" />
                    Kids Dashboard
                </Link>
                <Link
                    href={logout()}
                    method="post"
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#777777] shadow-[0_2px_0_#C4C4C4] transition-all hover:border-[#FF4B4B] hover:text-[#FF4B4B] active:translate-y-0.5 active:shadow-none"
                >
                    <LogOut className="size-4" />
                    Log out
                </Link>
            </div>
        </div>
    );
}
