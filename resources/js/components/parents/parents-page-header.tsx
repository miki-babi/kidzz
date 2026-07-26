import { Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    ChevronDown,
    Home,
    LogOut,
    Settings,
    Shield,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { dashboard, logout } from '@/routes';
import { results as gameResults } from '@/routes/games';
import { index as parentsIndex } from '@/routes/parents';
import { edit as parentsControls } from '@/routes/parents/controls';
import { edit as profileSettings } from '@/routes/profile';

export type ParentsPageActive =
    | 'overview'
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
    id: 'overview' | 'results';
    label: string;
    icon: LucideIcon;
    href: string;
    accent: string;
    activeAccent: string;
};

const pillBase =
    'inline-flex items-center gap-2 rounded-xl border-2 bg-white px-3 py-2 text-sm font-bold shadow-[0_2px_0_var(--color-duo-shadow)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none dark:bg-zinc-900 dark:shadow-none';

export function ParentsPageHeader({
    title,
    subtitle,
    active,
}: ParentsPageHeaderProps) {
    const { auth } = usePage().props;
    const resolvedActive =
        active === 'progress' || active === 'overview' ? 'overview' : active;

    const handleLogout = () => {
        router.flushAll();
    };

    const pills: NavPill[] = [
        {
            id: 'overview',
            label: 'Overview',
            icon: Users,
            href: parentsIndex.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-blue hover:text-duo-blue dark:border-zinc-700 dark:text-zinc-400',
            activeAccent:
                'border-duo-blue bg-[#E8F4FD] text-duo-blue shadow-[0_2px_0_var(--color-duo-blue)] dark:bg-duo-blue/15 dark:shadow-none',
        },
        {
            id: 'results',
            label: 'Games',
            icon: BarChart3,
            href: gameResults.url(),
            accent: 'border-duo-border text-duo-textlight hover:border-duo-green hover:text-duo-green dark:border-zinc-700 dark:text-zinc-400',
            activeAccent:
                'border-duo-green bg-duo-greenlight text-duo-darkgreen shadow-[0_2px_0_var(--color-duo-green)] dark:bg-duo-green/15 dark:text-duo-green dark:shadow-none',
        },
    ];

    return (
        <div className="flex flex-col gap-5 border-b-2 border-duo-border pb-5 lg:flex-row lg:items-end lg:justify-between lg:gap-8 dark:border-zinc-700">
            <div className="max-w-2xl min-w-0">
                <h1 className="text-3xl font-black tracking-tight text-duo-text sm:text-4xl lg:text-5xl dark:text-white">
                    {title}
                </h1>
                <p className="mt-2 text-sm font-bold text-duo-textlight sm:text-base dark:text-zinc-400">
                    {subtitle}
                </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
                <nav
                    aria-label="Parents navigation"
                    className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-duo-border bg-white/80 p-2 shadow-[0_2px_0_var(--color-duo-shadow)] backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900/80 dark:shadow-none"
                >
                    {pills.map(
                        ({
                            id,
                            label,
                            icon: Icon,
                            href,
                            accent,
                            activeAccent,
                        }) => {
                            const isActive = resolvedActive === id;

                            return (
                                <Link
                                    key={id}
                                    href={href}
                                    prefetch
                                    className={cn(
                                        pillBase,
                                        isActive ? activeAccent : accent,
                                    )}
                                >
                                    <Icon
                                        className="size-4"
                                        strokeWidth={2.5}
                                    />
                                    <span className="whitespace-nowrap">
                                        {label}
                                    </span>
                                </Link>
                            );
                        },
                    )}
                </nav>

                <DropdownMenu>
                    <DropdownMenuTrigger
                        className={cn(
                            pillBase,
                            'border-duo-border text-duo-textlight hover:border-duo-purple hover:text-duo-purple dark:border-zinc-700 dark:text-zinc-300',
                        )}
                    >
                        <Settings className="size-4" strokeWidth={2.5} />
                        <span className="whitespace-nowrap">Account</span>
                        <ChevronDown className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-56">
                        <DropdownMenuLabel className="font-normal">
                            <div className="flex flex-col gap-0.5">
                                <span className="text-sm font-semibold">
                                    {auth.user?.name ?? 'Parent account'}
                                </span>
                                {auth.user?.email && (
                                    <span className="text-xs text-muted-foreground">
                                        {auth.user.email}
                                    </span>
                                )}
                            </div>
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                            <Link
                                href={parentsControls.url()}
                                prefetch
                                className="cursor-pointer"
                            >
                                <Shield className="size-4" />
                                Parental Controls
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link
                                href={profileSettings.url()}
                                prefetch
                                className="cursor-pointer"
                            >
                                <Settings className="size-4" />
                                Settings
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                            <Link
                                href={dashboard.url()}
                                prefetch
                                className="cursor-pointer"
                            >
                                <Home className="size-4" />
                                Kids Dashboard
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild variant="destructive">
                            <Link
                                href={logout.url()}
                                method="post"
                                as="button"
                                onClick={handleLogout}
                                data-test="logout-button"
                                className="w-full cursor-pointer"
                            >
                                <LogOut className="size-4" />
                                Log out
                            </Link>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
