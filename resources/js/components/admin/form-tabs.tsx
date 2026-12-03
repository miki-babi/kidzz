import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Simple state-driven tabs for the admin game form — no router coupling,
 * switching is instant and preserves all form state.
 */

export type FormTab = {
    id: string;
    label: string;
    content: ReactNode;
};

export function FormTabs({
    tabs,
    activeTab,
    onTabChange,
}: {
    tabs: FormTab[];
    activeTab?: string;
    onTabChange?: (id: string) => void;
}) {
    const [internalActive, setInternalActive] = useState(tabs[0]?.id ?? '');
    const active = activeTab ?? internalActive;

    function select(id: string) {
        setInternalActive(id);
        onTabChange?.(id);
    }

    const activeTabContent = tabs.find((tab) => tab.id === active) ?? tabs[0];

    return (
        <div>
            <div className="mb-4 flex flex-wrap gap-1 rounded-lg border border-input bg-muted/40 p-1">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => select(tab.id)}
                        className={cn(
                            'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                            tab.id === activeTabContent?.id
                                ? 'bg-background text-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            {/*
              Render only the active tab: engine configs hold large nested
              trees, and hidden tabs would still run controlled inputs.
              State lives in the parent form hook, so nothing is lost.
            */}
            <div>{activeTabContent?.content}</div>
        </div>
    );
}
