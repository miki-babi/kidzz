import type { CSSProperties } from 'react';

interface GameFaceImageProps {
    src: string;
    alt: string;
    /**
     * cover — fill parent (Emotions tiles).
     * contain — keep natural aspect ratio within parent (Matching images).
     */
    fit?: 'cover' | 'contain';
    /** Knock out near-white photo backgrounds against colored playfields. */
    blendMode?: CSSProperties['mixBlendMode'];
    className?: string;
}

/**
 * Shared face/photo treatment for Emotions + Matching shells.
 */
export function GameFaceImage({
    src,
    alt,
    fit = 'cover',
    blendMode,
    className = '',
}: GameFaceImageProps) {
    const fitClass =
        fit === 'contain'
            ? 'h-auto w-auto max-h-full max-w-full object-contain'
            : 'size-full object-cover object-center';

    return (
        <img
            src={src}
            alt={alt}
            className={`${fitClass} ${className}`}
            style={blendMode ? { mixBlendMode: blendMode } : undefined}
            draggable={false}
        />
    );
}
