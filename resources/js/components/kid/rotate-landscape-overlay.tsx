type RotateLandscapeOverlayProps = {
    active: boolean;
};

export function RotateLandscapeOverlay({
    active,
}: RotateLandscapeOverlayProps) {
    return (
        <div
            className={`rotate-landscape-overlay${active ? ' is-active' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-hidden={!active}
            aria-label="Please rotate your device"
        >
            <div className="rotate-landscape-icon" aria-hidden />
            <p className="text-xl font-extrabold tracking-tight">
                Turn your device sideways
            </p>
            <p className="max-w-xs text-sm font-semibold opacity-80">
                This play area works best in landscape.
            </p>
        </div>
    );
}
