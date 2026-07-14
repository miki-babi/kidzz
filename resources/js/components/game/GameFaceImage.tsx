import type { CSSProperties } from 'react';

interface GameFaceImageProps {
    src: string;
    alt: string;
    /** Knock out near-white photo backgrounds against colored playfields. */
    blendMode?: CSSProperties['mixBlendMode'];
    className?: string;
}

/**
 * Shared face/photo treatment for Emotions + Matching shells.
 * Always fills its parent — stretch/crop small images with object-cover.
 */
export function GameFaceImage({
    src,
    alt,
    blendMode,
    className = '',
}: GameFaceImageProps) {
    return (
        <img
            src={src}
            alt={alt}
            className={`size-full object-cover object-center ${className}`}
            style={blendMode ? { mixBlendMode: blendMode } : undefined}
            draggable={false}
        />
    );
}
