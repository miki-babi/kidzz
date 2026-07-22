import { RotateCcw } from 'lucide-react';
import { useEffect, useRef   } from 'react';
import type {CSSProperties, MouseEvent} from 'react';
import { GameFaceImage } from '@/components/game/GameFaceImage';

export type GameFaceMediaType = 'image' | 'video';

interface GameFaceMediaProps {
    src: string;
    alt: string;
    mediaType?: GameFaceMediaType;
    /**
     * cover — fill parent (Emotions tiles).
     * contain — keep natural aspect ratio within parent (Matching images).
     */
    fit?: 'cover' | 'contain';
    /** Knock out near-white photo backgrounds against colored playfields. */
    blendMode?: CSSProperties['mixBlendMode'];
    className?: string;
    /** When true, pause looping face videos (e.g. shell pause overlay). */
    paused?: boolean;
}

/**
 * Face/photo treatment for Emotions (+ Matching images).
 * Videos autoplay muted + loop with an in-card replay control.
 */
export function GameFaceMedia({
    src,
    alt,
    mediaType = 'image',
    fit = 'cover',
    blendMode,
    className = '',
    paused = false,
}: GameFaceMediaProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);

    useEffect(() => {
        const video = videoRef.current;

        if (!video || mediaType !== 'video') {
            return;
        }

        if (paused) {
            video.pause();

            return;
        }

        void video.play().catch(() => {
            // Autoplay can fail until a user gesture; replay still works.
        });
    }, [paused, mediaType, src]);

    if (mediaType !== 'video') {
        return (
            <GameFaceImage
                src={src}
                alt={alt}
                fit={fit}
                blendMode={blendMode}
                className={className}
            />
        );
    }

    const fitClass =
        fit === 'contain'
            ? 'h-auto w-auto max-h-full max-w-full object-contain'
            : 'size-full object-cover object-center';

    const handleReplay = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();

        const video = videoRef.current;

        if (!video) {
            return;
        }

        video.currentTime = 0;
        void video.play().catch(() => {
            // Ignore play() rejection when the browser blocks it.
        });
    };

    return (
        <div className="relative size-full min-h-[inherit]">
            <video
                ref={videoRef}
                src={src}
                aria-label={alt}
                className={`${fitClass} ${className}`}
                style={blendMode ? { mixBlendMode: blendMode } : undefined}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                draggable={false}
            />
            <button
                type="button"
                onClick={handleReplay}
                aria-label={`Replay ${alt}`}
                className="absolute right-2 bottom-2 z-10 flex size-9 items-center justify-center rounded-full border-2 border-white/80 bg-black/45 text-white shadow-sm transition-transform active:scale-95 sm:size-10"
            >
                <RotateCcw className="size-4 sm:size-5" aria-hidden />
            </button>
        </div>
    );
}
