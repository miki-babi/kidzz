import { router } from '@inertiajs/react';
import { useEffect } from 'react';

const MUSIC_SRC = '/asset/music.mp4';
const MUSIC_VOLUME = 1;
const LOG_PREFIX = '[BackgroundMusic]';

const ALLOWED_COMPONENTS = new Set(['dashboard', 'games', 'games/show']);

let sharedMedia: HTMLVideoElement | null = null;
let audioContext: AudioContext | null = null;
let unlocked = false;
let activeComponent = '';
let heartbeatId: number | null = null;
let listenersBound = false;

function shouldPlayMusic(component: string): boolean {
    return ALLOWED_COMPONENTS.has(component);
}

function mediaErrorMessage(media: HTMLMediaElement): string {
    const error = media.error;

    if (!error) {
        return 'none';
    }

    const codes: Record<number, string> = {
        1: 'MEDIA_ERR_ABORTED',
        2: 'MEDIA_ERR_NETWORK',
        3: 'MEDIA_ERR_DECODE',
        4: 'MEDIA_ERR_SRC_NOT_SUPPORTED',
    };

    return `${codes[error.code] ?? `code ${error.code}`} (${error.message || 'no message'})`;
}

function getMedia(): HTMLVideoElement {
    if (sharedMedia) {
        return sharedMedia;
    }

    const media = document.createElement('video');
    media.src = MUSIC_SRC;
    media.preload = 'auto';
    media.loop = true;
    media.playsInline = true;
    media.setAttribute('playsinline', 'true');
    media.setAttribute('webkit-playsinline', 'true');
    media.muted = false;
    media.volume = MUSIC_VOLUME;
    media.tabIndex = -1;
    media.setAttribute('aria-hidden', 'true');
    // Keep a real box so Safari is less likely to suspend “invisible” media.
    media.style.cssText =
        'position:fixed;width:2px;height:2px;opacity:0.01;pointer-events:none;left:0;top:0;z-index:-1;';

    media.addEventListener('loadeddata', () => {
        console.info(`${LOG_PREFIX} loadeddata`, {
            duration: media.duration,
            readyState: media.readyState,
        });
    });

    media.addEventListener('canplay', () => {
        console.info(`${LOG_PREFIX} canplay`, {
            readyState: media.readyState,
        });
    });

    media.addEventListener('playing', () => {
        console.info(`${LOG_PREFIX} playing`, {
            currentTime: media.currentTime,
            paused: media.paused,
            muted: media.muted,
            volume: media.volume,
        });
        startHeartbeat(media);
    });

    media.addEventListener('pause', () => {
        console.info(`${LOG_PREFIX} paused`, {
            currentTime: media.currentTime,
            component: activeComponent,
        });
        stopHeartbeat();
    });

    media.addEventListener('error', () => {
        console.error(`${LOG_PREFIX} media error`, {
            error: mediaErrorMessage(media),
            src: media.currentSrc || MUSIC_SRC,
            networkState: media.networkState,
            readyState: media.readyState,
        });
    });

    document.body.appendChild(media);
    sharedMedia = media;

    console.info(`${LOG_PREFIX} created shared media element`, {
        src: MUSIC_SRC,
        canPlayType: media.canPlayType('video/mp4'),
    });

    return media;
}

function startHeartbeat(media: HTMLVideoElement): void {
    stopHeartbeat();

    let ticks = 0;
    heartbeatId = window.setInterval(() => {
        ticks += 1;
        console.info(`${LOG_PREFIX} heartbeat`, {
            tick: ticks,
            currentTime: media.currentTime,
            paused: media.paused,
            muted: media.muted,
            volume: media.volume,
            readyState: media.readyState,
        });

        if (ticks >= 8) {
            stopHeartbeat();
        }
    }, 1000);
}

function stopHeartbeat(): void {
    if (heartbeatId !== null) {
        window.clearInterval(heartbeatId);
        heartbeatId = null;
    }
}

async function unlockAudioSession(): Promise<void> {
    try {
        const AC =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext })
                .webkitAudioContext;

        if (!AC) {
            return;
        }

        audioContext ??= new AC();

        if (audioContext.state === 'suspended') {
            await audioContext.resume();
            console.info(`${LOG_PREFIX} AudioContext resumed`, {
                state: audioContext.state,
            });
        }
    } catch (error) {
        console.warn(`${LOG_PREFIX} AudioContext unlock failed`, error);
    }
}

async function playMedia(reason: string): Promise<void> {
    const media = getMedia();

    media.muted = false;
    media.volume = MUSIC_VOLUME;

    console.info(`${LOG_PREFIX} play attempt`, {
        reason,
        component: activeComponent,
        unlocked,
        paused: media.paused,
        muted: media.muted,
        volume: media.volume,
        currentTime: media.currentTime,
        readyState: media.readyState,
    });

    try {
        await media.play();
        unlocked = true;
        console.info(`${LOG_PREFIX} play() resolved`, {
            reason,
            currentTime: media.currentTime,
            paused: media.paused,
            muted: media.muted,
            volume: media.volume,
        });
    } catch (error) {
        console.warn(`${LOG_PREFIX} play() rejected`, {
            reason,
            error: error instanceof Error ? error.message : String(error),
            mediaError: mediaErrorMessage(media),
        });
    }
}

function syncPlayback(component: string, reason: string): void {
    const allowed = shouldPlayMusic(component);
    activeComponent = component;
    const media = getMedia();

    console.info(`${LOG_PREFIX} sync`, {
        reason,
        component,
        allowed,
        unlocked,
        paused: media.paused,
        readyState: media.readyState,
    });

    if (!allowed) {
        media.pause();

        return;
    }

    void playMedia(reason);
}

function bindGestureUnlock(): void {
    if (listenersBound) {
        return;
    }

    listenersBound = true;

    const unlock = (event: Event) => {
        console.info(`${LOG_PREFIX} gesture`, {
            type: event.type,
            unlocked,
            paused: sharedMedia?.paused ?? true,
            component: activeComponent,
            allowed: shouldPlayMusic(activeComponent),
        });

        void unlockAudioSession();

        if (!shouldPlayMusic(activeComponent)) {
            console.info(`${LOG_PREFIX} gesture on disallowed page — not playing`);

            return;
        }

        if (unlocked && sharedMedia && !sharedMedia.paused) {
            // Still force unmute/volume in case iOS flipped mute.
            sharedMedia.muted = false;
            sharedMedia.volume = MUSIC_VOLUME;
            console.info(`${LOG_PREFIX} already playing — forced unmute/volume`, {
                muted: sharedMedia.muted,
                volume: sharedMedia.volume,
                currentTime: sharedMedia.currentTime,
            });

            return;
        }

        void playMedia(`gesture:${event.type}`);
    };

    const options: AddEventListenerOptions = { capture: true, passive: true };

    document.addEventListener('pointerdown', unlock, options);
    document.addEventListener('touchstart', unlock, options);
    document.addEventListener('keydown', unlock, options);
    document.addEventListener('click', unlock, options);

    router.on('navigate', (event) => {
        const nextComponent = event.detail.page.component;
        console.info(`${LOG_PREFIX} navigate`, {
            from: activeComponent,
            to: nextComponent,
            url: event.detail.page.url,
        });
        syncPlayback(nextComponent, 'navigate');
    });
}

type BackgroundMusicProps = {
    initialComponent?: string;
};

export function BackgroundMusic({
    initialComponent = '',
}: BackgroundMusicProps) {
    useEffect(() => {
        console.info(`${LOG_PREFIX} hook mount`, { initialComponent });
        bindGestureUnlock();
        syncPlayback(initialComponent || activeComponent || 'dashboard', 'mount');
    }, [initialComponent]);

    // Media lives on document.body as a singleton (survives StrictMode/HMR remounts).
    return null;
}
