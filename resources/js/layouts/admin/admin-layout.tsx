import { Link, usePage } from '@inertiajs/react';
import {
    ClipboardList,
    Gamepad2,
    LayoutGrid,
    Music,
    Shapes,
    Trophy,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { edit as appAudioEdit } from '@/actions/App/Http/Controllers/Admin/AppAudioController';
import { index as gamesIndex } from '@/actions/App/Http/Controllers/Admin/GameController';
import { index as onboardingIndex } from '@/actions/App/Http/Controllers/Admin/OnboardingQuestionController';
import { index as scoresIndex } from '@/actions/App/Http/Controllers/Admin/ScoreController';
import { index as skillsIndex } from '@/actions/App/Http/Controllers/Admin/SkillController';
import { Breadcrumbs } from '@/components/breadcrumbs';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import type { BreadcrumbItem } from '@/types';

const NAV_ITEMS = [
    { title: 'Games', url: gamesIndex.url(), icon: Gamepad2 },
    { title: 'Skills', url: skillsIndex.url(), icon: Shapes },
    { title: 'Scores', url: scoresIndex.url(), icon: Trophy },
    {
        title: 'Onboarding Questions',
        url: onboardingIndex.url(),
        icon: ClipboardList,
    },
    { title: 'App Audio', url: appAudioEdit.url(), icon: Music },
];

export default function AdminLayout({
    children,
    breadcrumbs = [],
}: {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}) {
    const { url } = usePage();
    const sidebarOpen = usePage().props.sidebarOpen as boolean | undefined;

    return (
        <SidebarProvider defaultOpen={sidebarOpen !== false}>
            <Sidebar>
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton size="lg" asChild>
                                <Link href={gamesIndex.url()}>
                                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                        <LayoutGrid className="size-4" />
                                    </div>
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">
                                            Lifeline Kids
                                        </span>
                                        <span className="truncate text-xs text-muted-foreground">
                                            Admin
                                        </span>
                                    </div>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Manage</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {NAV_ITEMS.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={url.startsWith(item.url)}
                                        >
                                            <Link href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <header className="flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border/50 px-4">
                    <SidebarTrigger className="-ml-1" />
                    {breadcrumbs.length > 0 && (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    )}
                </header>
                <main className="flex-1 p-4 sm:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
