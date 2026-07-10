import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { ParentalGateDialog } from '@/components/parents/parental-gate-dialog';
import { KidTopBar } from '@/components/kid/kid-top-bar';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { useKidOrientation } from '@/hooks/use-kid-orientation';
import { cn } from '@/lib/utils';
import type { AppLayoutProps } from '@/types';

export default function AppKidLayout({ children }: AppLayoutProps) {
    const [familyGateOpen, setFamilyGateOpen] = useState(false);
    const { isPortrait } = useKidOrientation('landscape');
    const { component } = usePage();
    const isDashboard = component === 'dashboard';

    return (
        <div
            className={cn(
                'relative flex min-h-dvh w-full flex-col',
                isDashboard ? 'kid-village-bg' : 'kid-sky-bg',
            )}
            style={
                isDashboard
                    ? {
                          backgroundImage: 'url(/asset/background.png)',
                      }
                    : undefined
            }
        >
            <KidTopBar onFamilyClick={() => setFamilyGateOpen(true)} />

            <main className="flex min-h-0 w-full flex-1 flex-col pb-4">
                {children}
            </main>

            <ParentalGateDialog
                open={familyGateOpen}
                onOpenChange={setFamilyGateOpen}
            />

            <RotateLandscapeOverlay active={isPortrait} />
        </div>
    );
}
