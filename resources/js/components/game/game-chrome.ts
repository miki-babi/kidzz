/**
 * Shared top-chrome controls (pause / hint) so every game shell
 * renders them at the same on-screen size.
 */
const chromeButtonBase =
    'absolute z-30 size-[64px] transition-transform active:scale-95 lg:size-[96px]';

export const gameChromePauseClassName = `${chromeButtonBase} top-2 left-2`;

export const gameChromeHintClassName = `${chromeButtonBase} top-2 right-2`;

export const gameChromeButtonImageClassName = 'size-full object-contain';

/** Stage padding below the pause/hint row. */
export const gameChromeStageClearanceClassName = 'pt-[80px] lg:pt-[112px]';

/** Absolute hint panel offset matching the stage clearance. */
export const gameChromeHintPanelClearanceClassName =
    'top-[80px] lg:top-[112px]';
