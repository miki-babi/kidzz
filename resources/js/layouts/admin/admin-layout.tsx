import { Link, usePage } from '@inertiajs/react';
import {
    ChevronsUpDown,
    ClipboardList,
    Gamepad2,
    LayoutGrid,
    Music,
    Shapes,
    Trophy,
} from 'lucide-react';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { edit as appAudioEdit } from '@/actions/App/Http/Controllers/Admin/AppAudioController';
import { index as gamesIndex } from '@/actions/App/Http/Controllers/Admin/GameController';
import { index as onboardingIndex } from '@/actions/App/Http/Controllers/Admin/OnboardingQuestionController';
import { index as scoresIndex } from '@/actions/App/Http/Controllers/Admin/ScoreController';
import { index as skillsIndex } from '@/actions/App/Http/Controllers/Admin/SkillController';
import { Breadcrumbs } from '@/components/breadcrumbs';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import type { BreadcrumbItem } from '@/types';

const NAV_GROUPS = [
    {
        label: 'Catalog',
        items: [
            { title: 'Games', url: gamesIndex.url(), icon: Gamepad2 },
            { title: 'Skills', url: skillsIndex.url(), icon: Shapes },
        ],
    },
    {
        label: 'Insights',
        items: [{ title: 'Scores', url: scoresIndex.url(), icon: Trophy }],
    },
    {
        label: 'Content',
        items: [
            {
                title: 'Onboarding Questions',
                url: onboardingIndex.url(),
                icon: ClipboardList,
            },
            { title: 'App Audio', url: appAudioEdit.url(), icon: Music },
        ],
    },
];

/**
 * Keeps the admin design tokens (accent color, font) scoped to the admin
 * panel: the class lives on <html> so Radix portals inherit it too, and
 * is removed when navigating back to the player-facing app.
 */
function useAdminScope() {
    useEffect(() => {
        document.documentElement.classList.add('admin-scope');

        return () => {
            document.documentElement.classList.remove('admin-scope');
        };
    }, []);
}

export default function AdminLayout({
    children,
    breadcrumbs = [],
}: {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
}) {
    const { url } = usePage();
    const sidebarOpen = usePage().props.sidebarOpen as boolean | undefined;
    const user = usePage().props.auth.user;

    useAdminScope();

    return (
        <SidebarProvider defaultOpen={sidebarOpen !== false}>
            <Sidebar collapsible="icon">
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
                    {NAV_GROUPS.map((group) => (
                        <SidebarGroup key={group.label}>
                            <SidebarGroupLabel>
                                {group.label}
                            </SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {group.items.map((item) => (
                                        <SidebarMenuItem key={item.title}>
                                            <SidebarMenuButton
                                                asChild
                                                isActive={url.startsWith(
                                                    item.url,
                                                )}
                                                tooltip={item.title}
                                                className="relative before:absolute before:top-1/2 before:left-0 before:h-4 before:w-[3px] before:-translate-y-1/2 before:rounded-full before:bg-primary before:opacity-0 before:transition-opacity data-[active=true]:font-medium data-[active=true]:text-primary data-[active=true]:before:opacity-100"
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
                    ))}
                </SidebarContent>
                <SidebarFooter>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <SidebarMenuButton
                                        size="lg"
                                        className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                        aria-label="User menu"
                                    >
                                        <UserInfo user={user} />
                                        <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground" />
                                    </SidebarMenuButton>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                                    side="top"
                                    align="end"
                                    sideOffset={4}
                                >
                                    <div className="px-2 py-1.5 text-xs text-muted-foreground">
                                        Administrator
                                    </div>
                                    <UserMenuContent user={user} />
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>
                <SidebarRail />
            </Sidebar>
            <SidebarInset>
                <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-background/80 px-4 backdrop-blur-sm">
                    <SidebarTrigger
                        className="-ml-1"
                        aria-label="Toggle sidebar"
                    />
                    {breadcrumbs.length > 0 && (
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    )}
                </header>
                <main className="flex-1 p-4 sm:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
