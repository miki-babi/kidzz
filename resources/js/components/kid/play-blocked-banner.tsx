import { Clock } from 'lucide-react';
import {
    playBlockedMessage
    
} from '@/types/play-access';
import type {PlayAccess} from '@/types/play-access';

type PlayBlockedBannerProps = {
    playAccess: PlayAccess;
};

export function PlayBlockedBanner({ playAccess }: PlayBlockedBannerProps) {
    if (playAccess.allowed) {
        return null;
    }

    return (
        <div
            role="status"
            className="mx-4 mt-2 shrink-0 rounded-2xl border-2 border-[#FFC800] bg-[#FFF3C7] px-4 py-3 shadow-[0_2px_0_#E5A800] sm:mx-6 lg:mx-8"
        >
            <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#FF9600]">
                    <Clock className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                    <p className="text-sm font-black tracking-wide text-[#3C3C3C] uppercase">
                        Play paused
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#777777]">
                        {playBlockedMessage(playAccess)}
                    </p>
                </div>
            </div>
        </div>
    );
}
