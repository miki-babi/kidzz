import { useState } from 'react';
import { engineMeta } from '@/components/admin/tokens';
import { cn } from '@/lib/utils';

/**
 * Game thumbnail with a graceful fallback: missing or broken images
 * degrade to a soft engine-tinted tile showing the game's initial.
 * Images are lazy-loaded so long tables stay fast.
 */
export function GameThumb({
    src,
    name,
    engine,
    size = 'md',
    className,
}: {
    src: string | null;
    name: string;
    engine: string | null;
    size?: 'md' | 'lg';
    className?: string;
}) {
    const [errored, setErrored] = useState(false);
    const meta = engineMeta(engine);
    const Icon = meta.icon;

    const sizeClasses =
        size === 'lg' ? 'aspect-video w-full rounded-t-xl' : 'size-11 rounded-lg';

    const initial = name.trim().charAt(0).toUpperCase();

    if (!src || errored) {
        return (
            <div
                className={cn(
                    'flex items-center justify-center overflow-hidden border border-border/60 select-none',
                    meta.tileClasses,
                    sizeClasses,
                    className,
                )}
                role="img"
                aria-label={`No image for ${name}`}
            >
                {size === 'lg' ? (
                    <div className="flex flex-col items-center gap-1.5 py-4">
                        <Icon className="size-8 opacity-80" aria-hidden="true" />
                        <span className="text-lg font-bold opacity-90">
                            {initial}
                        </span>
                    </div>
                ) : (
                    <span className="text-base font-bold opacity-90">
                        {initial || <Icon className="size-5" aria-hidden="true" />}
                    </span>
                )}
            </div>
        );
    }

    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setErrored(true)}
            className={cn(
                'border border-border/60 object-cover',
                sizeClasses,
                className,
            )}
        />
    );
}
