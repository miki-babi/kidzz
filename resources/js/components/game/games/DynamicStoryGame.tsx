import { router } from '@inertiajs/react';
import { ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    gameChromeButtonImageClassName,
    gameChromePauseClassName,
} from '@/components/game/game-chrome';
import { useGamePlay } from '@/components/game/game-play-context';
import { RewardOverlay } from '@/components/game/RewardOverlay';
import { RotateLandscapeOverlay } from '@/components/kid/rotate-landscape-overlay';
import { useGameCompletion } from '@/hooks/use-game-completion';
import { useKidOrientation } from '@/hooks/use-kid-orientation';
import {
    pauseCurrentAudio,
    playAudioUrl,
    resumeCurrentAudio,
    stopCurrentAudio,
} from '@/lib/feedback';
import { useGameStartTime } from '@/lib/game-timing';
import {
    pickLocalizedAudio,
    pickLocalizedText,
} from '@/lib/localized-audio';
import { dashboard } from '@/routes';

export function DynamicStoryGame() {
    const game = useGamePlay();
    const story = game.story;
    const { i18n } = useTranslation();
    const language = i18n.language;
    const { isPortrait } = useKidOrientation('landscape');
    const [pageIndex, setPageIndex] = useState(0);
    const [turning, setTurning] = useState(false);
    const [paused, setPaused] = useState(false);
    const [won, setWon] = useState(false);
    const [narrating, setNarrating] = useState(false);
    const startTime = useGameStartTime();
    const turnTimeoutRef = useRef<number | null>(null);
    const complete = useGameCompletion(
        game.routePath,
        'communication',
        0,
        0,
        startTime,
    );

    const pages = story?.pages ?? [];
    const page = pages[pageIndex];
    const isLastPage = pageIndex >= pages.length - 1;
    const storyText = pickLocalizedText(page?.text, language);
    const narrationUrl = pickLocalizedAudio(page?.voice, language);

    useEffect(() => {
        return () => {
            if (turnTimeoutRef.current !== null) {
                window.clearTimeout(turnTimeoutRef.current);
            }

            stopCurrentAudio();
        };
    }, []);

    useEffect(() => {
        if (won) {
            stopCurrentAudio();
            setNarrating(false);

            return;
        }

        if (paused || turning) {
            pauseCurrentAudio();
            setNarrating(false);

            return;
        }

        if (resumeCurrentAudio()) {
            setNarrating(true);
        }
    }, [paused, turning, won]);

    useEffect(() => {
        if (! page || won || paused || turning) {
            return;
        }

        if (! narrationUrl) {
            stopCurrentAudio();
            setNarrating(false);

            return;
        }

        const audio = playAudioUrl(narrationUrl);
        setNarrating(true);

        if (! audio) {
            return;
        }

        audio.onended = () => {
            setNarrating(false);
        };
    }, [page, pageIndex, narrationUrl, won, paused, turning]);

    const handleExit = useCallback(() => {
        stopCurrentAudio();
        router.visit(dashboard.url());
    }, []);

    const toggleNarration = useCallback(() => {
        if (! narrationUrl || paused || turning || won) {
            return;
        }

        if (narrating) {
            pauseCurrentAudio();
            setNarrating(false);

            return;
        }

        if (resumeCurrentAudio()) {
            setNarrating(true);

            return;
        }

        const audio = playAudioUrl(narrationUrl);
        setNarrating(true);

        if (audio) {
            audio.onended = () => {
                setNarrating(false);
            };
        }
    }, [narrationUrl, narrating, paused, turning, won]);

    const handleNext = useCallback(() => {
        if (turning || paused || won) {
            return;
        }

        if (isLastPage) {
            stopCurrentAudio();
            setWon(true);
            complete(100);

            return;
        }

        setTurning(true);
        stopCurrentAudio();
        setNarrating(false);
        turnTimeoutRef.current = window.setTimeout(() => {
            setPageIndex((current) => current + 1);
            setTurning(false);
            turnTimeoutRef.current = null;
        }, 650);
    }, [complete, isLastPage, paused, turning, won]);

    if (!story || pages.length === 0 || !page) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-[#F6D0D4] px-4 text-[#4A4A4A]">
                <div className="text-center">
                    <h1 className="text-2xl font-extrabold sm:text-3xl">
                        Story not configured
                    </h1>
                    <p className="mt-2 text-sm font-semibold text-[#4A4A4A]/80 sm:text-base">
                        Add at least one page in the admin Story tab.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="no-select relative flex h-dvh max-h-dvh w-full overflow-hidden bg-[#F6D0D4]">
            <button
                type="button"
                onClick={() => {
                    pauseCurrentAudio();
                    setPaused(true);
                }}
                aria-label="Pause story"
                className={gameChromePauseClassName}
            >
                <img
                    src="/asset/pause.png"
                    alt=""
                    className={gameChromeButtonImageClassName}
                    draggable={false}
                />
            </button>

            <div
                className="flex min-h-0 min-w-0 flex-1 items-stretch px-4 pb-6 pt-[80px] lg:px-8 lg:pt-[112px]"
                style={{ perspective: '1400px' }}
            >
                <div
                    className="flex min-h-0 min-w-0 flex-1 origin-left items-stretch gap-4 lg:gap-10"
                    style={{
                        transformStyle: 'preserve-3d',
                        transition: 'transform 650ms ease-in-out',
                        transform: turning ? 'rotateY(-180deg)' : 'rotateY(0deg)',
                        backfaceVisibility: 'hidden',
                    }}
                >
                    <div className="relative flex min-h-0 min-w-0 flex-[1.15] items-center justify-center">
                        {page.illustration_url ? (
                            <img
                                src={page.illustration_url}
                                alt=""
                                className="max-h-full max-w-full object-contain"
                                draggable={false}
                            />
                        ) : (
                            <div className="flex h-full w-full items-center justify-center rounded-3xl bg-white/40 text-lg font-bold text-[#4A4A4A]/60">
                                No illustration
                            </div>
                        )}
                        {narrationUrl && (
                            <button
                                type="button"
                                onClick={toggleNarration}
                                aria-label={narrating ? 'Pause narration' : 'Play narration'}
                                className="absolute bottom-3 left-1/2 flex size-12 -translate-x-1/2 items-center justify-center rounded-full bg-black/35 text-white transition-transform active:scale-95 lg:size-14"
                            >
                                {narrating ? (
                                    <Pause className="size-6 fill-current" aria-hidden />
                                ) : (
                                    <Play className="size-6 fill-current" aria-hidden />
                                )}
                            </button>
                        )}
                    </div>
                    <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center px-2 lg:px-6">
                        <p className="max-w-md text-center text-lg font-semibold leading-relaxed text-[#4A4A4A] sm:text-xl lg:text-2xl">
                            {storyText}
                        </p>
                    </div>
                </div>
            </div>

            <button
                type="button"
                onClick={handleNext}
                aria-label={isLastPage ? 'Finish story' : 'Next page'}
                className="absolute right-4 bottom-4 z-30 flex size-16 items-center justify-center rounded-full bg-[#9A9A9A] text-white shadow-lg transition-transform active:scale-95 lg:right-6 lg:bottom-6 lg:size-20"
            >
                <ChevronRight className="size-10 stroke-[3]" aria-hidden />
            </button>

            {paused && (
                <div
                    className="absolute inset-0 z-40 flex items-center justify-center bg-[#1E3A5F]/70 px-6"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Story paused"
                >
                    <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white px-8 py-10 shadow-xl">
                        <p className="text-2xl font-extrabold text-[#1E3A5F]">
                            Paused
                        </p>
                        <button
                            type="button"
                            onClick={() => setPaused(false)}
                            className="w-full rounded-2xl bg-[#58CC02] py-3.5 text-lg font-extrabold tracking-wide text-white uppercase shadow-[0_4px_0_#3F9100] transition-transform active:translate-y-0.5 active:shadow-[0_2px_0_#3F9100]"
                        >
                            Resume
                        </button>
                        <button
                            type="button"
                            onClick={handleExit}
                            className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-white py-3.5 text-lg font-extrabold tracking-wide text-[#3C3C3C] uppercase transition-transform active:scale-[0.98]"
                        >
                            Exit
                        </button>
                    </div>
                </div>
            )}

            {won && <RewardOverlay stars={3} gameRoute={game.routePath} />}
            <RotateLandscapeOverlay active={isPortrait} />
        </div>
    );
}
