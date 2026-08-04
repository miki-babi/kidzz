import { useEffect, useState } from 'react';
import {
    getHintHandImageAvailable,
    probeHintHandImage,
    subscribeHintHandImageAvailable,
} from '@/lib/hint-hand';

/**
 * True when the custom hint-hand image is available; false uses emoji fallback.
 * While probing, defaults to true so we attempt the image first (onError flips it).
 */
export function useHintHandImage(): boolean {
    const [useImage, setUseImage] = useState(() => {
        const cached = getHintHandImageAvailable();

        return cached !== false;
    });

    useEffect(() => {
        probeHintHandImage();

        return subscribeHintHandImageAvailable((available) => {
            setUseImage(available);
        });
    }, []);

    return useImage;
}
