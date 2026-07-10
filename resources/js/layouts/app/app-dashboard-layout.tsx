import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { Breadcrumbs } from '@/components/breadcrumbs';
import type { AppLayoutProps } from '@/types';

export default function AppDashboardLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="header">
            {breadcrumbs.length > 0 && (
                <header className="flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border/50 px-4 sm:h-16 sm:px-6">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </header>
            )}

            <AppContent variant="header">{children}</AppContent>
        </AppShell>
    );
}
