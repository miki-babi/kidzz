import { Link } from '@inertiajs/react';
import { Palette, Shield, User } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { ParentsPageHeader } from '@/components/parents/parents-page-header';
import { ParentsPageShell } from '@/components/parents/parents-page-shell';
import { useCurrentUrl } from '@/hooks/use-current-url';
import AppDashboardLayout from '@/layouts/app/app-dashboard-layout';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

type SettingsNavItem = {
    title: string;
    href: ReturnType<typeof edit>;
    icon: LucideIcon;
};

const settingsNavItems: SettingsNavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: User,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: Shield,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <AppDashboardLayout>
            <ParentsPageShell>
                <ParentsPageHeader
                    title="Settings"
                    subtitle="Manage your profile, security, and account preferences"
                    active="settings"
                />

                <nav
                    className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
                    aria-label="Settings"
                >
                    {settingsNavItems.map((item) => {
                        const isActive = isCurrentOrParentUrl(item.href);
                        const Icon = item.icon;

                        return (
                            <Link
                                key={toUrl(item.href)}
                                href={item.href}
                                prefetch
                                className={cn(
                                    'inline-flex shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2 text-xs font-black tracking-wider whitespace-nowrap uppercase transition-all active:translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm',
                                    isActive
                                        ? 'border-duo-darkblue bg-duo-blue text-white shadow-[0_3px_0_var(--color-duo-darkblue)] hover:translate-y-px hover:shadow-[0_2px_0_var(--color-duo-darkblue)]'
                                        : 'border-duo-border bg-white text-duo-textlight shadow-[0_2px_0_var(--color-duo-shadow)] hover:translate-y-px hover:bg-duo-surface hover:shadow-[0_1px_0_var(--color-duo-shadow)]',
                                )}
                            >
                                <Icon className="size-4" />
                                {item.title}
                            </Link>
                        );
                    })}
                </nav>

                <div className="space-y-6">{children}</div>
            </ParentsPageShell>
        </AppDashboardLayout>
    );
}
