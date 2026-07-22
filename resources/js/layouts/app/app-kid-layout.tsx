import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { KidTopBar } from '@/components/kid/kid-top-bar';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { ParentalGateDialog } from '@/components/parents/parental-gate-dialog';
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
                'relative flex w-full flex-col',
                isDashboard
                    ? 'h-dvh overflow-hidden kid-village-bg'
                    : 'min-h-dvh kid-sky-bg',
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

            <main
                className={cn(
                    'flex min-h-0 w-full flex-1 flex-col',
                    !isDashboard && 'pb-4',
                )}
            >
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
