import { createInertiaApp } from '@inertiajs/react';
import { BackgroundMusic } from '@/components/kid/background-music';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppDashboardLayout from '@/layouts/app/app-dashboard-layout';
import AppKidLayout from '@/layouts/app/app-kid-layout';
import AuthLayout from '@/layouts/auth-layout';
import LandingLayout from '@/layouts/landing-layout';
import SettingsLayout from '@/layouts/settings/layout';
import './i18n';
const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'landing':
            case name === 'welcome':
                return LandingLayout;
            case name === 'dashboard':
            case name === 'games':
                return AppKidLayout;
            case name === 'games/results':
                return AppDashboardLayout;
            case name === 'parents':
            case name.startsWith('parents/'):
                return AppDashboardLayout;
            case name.startsWith('payment-tracking'):
                return AppDashboardLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return SettingsLayout;
            default:
                return null;
        }
    },
    strictMode: true,
    withApp(app, { page }) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <BackgroundMusic initialComponent={page.component} />
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
