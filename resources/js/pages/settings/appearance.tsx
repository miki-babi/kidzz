import { Head } from '@inertiajs/react';
import { Palette } from 'lucide-react';
import AppearanceTabs from '@/components/appearance-tabs';
import { SettingsSectionCard } from '@/components/settings/settings-section-card';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="space-y-6">
                <SettingsSectionCard
                    icon={Palette}
                    title="Appearance settings"
                    description="Update the appearance settings for your account"
                    accentClassName="bg-[#F3E8FF] text-duo-purple"
                >
                    <AppearanceTabs />
                </SettingsSectionCard>
            </div>
        </>
    );
}
