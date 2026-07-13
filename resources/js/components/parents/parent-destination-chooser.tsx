import { Link } from '@inertiajs/react';
import { BarChart3, Home, Shield, Users } from 'lucide-react';
import { dashboard } from '@/routes';
import { results as gameResults } from '@/routes/games';
import { index as parentsIndex } from '@/routes/parents';
import { edit as parentsControls } from '@/routes/parents/controls';

type ParentDestinationChooserProps = {
    onNavigate: () => void;
};

const destinations = [
    {
        label: 'Parents',
        description: 'Progress report & account',
        href: parentsIndex.url(),
        icon: Users,
        accent: 'text-[#1CB0F6]',
    },
    {
        label: 'Controls',
        description: 'Play schedule & time limits',
        href: parentsControls.url(),
        icon: Shield,
        accent: 'text-[#CE82FF]',
    },
    {
        label: 'Game Results',
        description: 'Play history by category',
        href: gameResults.url(),
        icon: BarChart3,
        accent: 'text-[#58CC02]',
    },
    {
        label: 'Kids Dashboard',
        description: 'Back to adventures',
        href: dashboard.url(),
        icon: Home,
        accent: 'text-[#FF9600]',
    },
] as const;

export function ParentDestinationChooser({
    onNavigate,
}: ParentDestinationChooserProps) {
    return (
        <div className="flex flex-col gap-4 pt-2">
            <div className="text-center">
                <h2 className="text-2xl font-black text-[#1CB0F6]">
                    Where to?
                </h2>
                <p className="mt-1 text-sm font-medium text-[#777777]">
                    Pick a destination for grown-ups
                </p>
            </div>

            <div className="flex flex-col gap-2" role="tablist">
                {destinations.map(
                    ({ label, description, href, icon: Icon, accent }) => (
                        <Link
                            key={label}
                            href={href}
                            prefetch
                            role="tab"
                            onClick={onNavigate}
                            className="flex items-center gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 text-left shadow-[0_2px_0_#C4C4C4] transition-all hover:border-[#1CB0F6] hover:bg-[#F7FBFF] active:translate-y-0.5 active:shadow-none"
                        >
                            <span
                                className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F0F0] ${accent}`}
                            >
                                <Icon className="size-5" />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-black tracking-wide text-[#3C3C3C] uppercase">
                                    {label}
                                </span>
                                <span className="block text-xs font-medium text-[#777777]">
                                    {description}
                                </span>
                            </span>
                        </Link>
                    ),
                )}
            </div>
        </div>
    );
}
