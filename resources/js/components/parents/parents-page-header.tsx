import { Link, router } from '@inertiajs/react';
import { BarChart3, Home, LogOut, Settings, Shield, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboard, logout } from '@/routes';
import { results as gameResults } from '@/routes/games';
import { index as parentsIndex } from '@/routes/parents';
import { edit as parentsControls } from '@/routes/parents/controls';
import { edit as profileSettings } from '@/routes/profile';

export type ParentsPageActive =
    | 'progress'
    | 'controls'
    | 'results'
    | 'settings';

type ParentsPageHeaderProps = {
    title: string;
    subtitle: string;
    active?: ParentsPageActive;
};

type NavPill = {
    id: ParentsPageActive | 'dashboard' | 'logout';
    label: string;
    icon: LucideIcon;
    href: string;
    accent: string;
    activeAccent: string;
    method?: 'post';
    onClick?: () => void;
    testId?: string;
};

const pillBase =
    'inline-flex items-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-sm font-bold shadow-[0_2px_0_var(--color-duo-shadow)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none';

export function ParentsPageHeader({
    title,
    subtitle,
    active,
}: ParentsPageHeaderProps) {
    const handleLogout = () => {
        router.flushAll();
    };

    const pills: NavPill[] = [
        {
            id: 'progress',
            label: 'Progress',
            icon: Users,
            href: parentsIndex.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-blue hover:text-duo-blue',
            activeAccent:
                'border-duo-blue bg-[#E8F4FD] text-duo-blue shadow-[0_2px_0_var(--color-duo-blue)]',
        },
        {
            id: 'controls',
            label: 'Controls',
            icon: Shield,
            href: parentsControls.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-purple hover:text-duo-purple',
            activeAccent:
                'border-duo-purple bg-[#F3E8FF] text-duo-purple shadow-[0_2px_0_var(--color-duo-purple)]',
        },
        {
            id: 'results',
            label: 'Game Results',
            icon: BarChart3,
            href: gameResults.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-green hover:text-duo-green',
            activeAccent:
                'border-duo-green bg-duo-greenlight text-duo-darkgreen shadow-[0_2px_0_var(--color-duo-green)]',
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: Settings,
            href: profileSettings.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-blue hover:text-duo-blue',
            activeAccent:
                'border-duo-blue bg-[#E8F4FD] text-duo-blue shadow-[0_2px_0_var(--color-duo-blue)]',
        },
        {
            id: 'dashboard',
            label: 'Kids Dashboard',
            icon: Home,
            href: dashboard.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-orange hover:text-duo-orange',
            activeAccent:
                'border-duo-orange bg-duo-yellowlight text-duo-orange shadow-[0_2px_0_var(--color-duo-orange)]',
        },
        {
            id: 'logout',
            label: 'Log out',
            icon: LogOut,
            href: logout.url(),
            method: 'post',
            onClick: handleLogout,
            testId: 'logout-button',
            accent: 'border-duo-border text-duo-textlight hover:border-duo-red hover:text-duo-red',
            activeAccent:
                'border-duo-red bg-duo-redlight text-duo-red shadow-[0_2px_0_var(--color-duo-red)]',
        },
    ];

    return (
        <div className="flex flex-col gap-5 border-b-2 border-duo-border pb-5 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <div className="max-w-2xl min-w-0">
                <h1 className="text-3xl font-black tracking-tight text-duo-text sm:text-4xl lg:text-5xl">
                    {title}
                </h1>
                <p className="mt-2 text-sm font-bold text-duo-textlight sm:text-base">
                    {subtitle}
                </p>
            </div>

            <nav
                aria-label="Parents navigation"
                className="flex shrink-0 flex-wrap items-center gap-2 rounded-2xl border-2 border-duo-border bg-white/80 p-2 shadow-[0_2px_0_var(--color-duo-shadow)] backdrop-blur-sm"
            >
                {pills.map(
                    ({
                        id,
                        label,
                        icon: Icon,
                        href,
                        accent,
                        activeAccent,
                        method,
                        onClick,
                        testId,
                    }) => {
                        const isActive = active === id;

                        return (
                            <Link
                                key={id}
                                href={href}
                                prefetch={method !== 'post'}
                                method={method}
                                as={method === 'post' ? 'button' : undefined}
                                onClick={onClick}
                                data-test={testId}
                                className={cn(
                                    pillBase,
                                    isActive ? activeAccent : accent,
                                    method === 'post' && 'cursor-pointer',
                                )}
                            >
                                <Icon className="size-4" strokeWidth={2.5} />
                                <span className="whitespace-nowrap">
                                    {label}
                                </span>
                            </Link>
                        );
                    },
                )}
            </nav>
        </div>
    );
}
