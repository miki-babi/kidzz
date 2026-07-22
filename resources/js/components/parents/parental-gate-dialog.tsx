import { router } from '@inertiajs/react';
import { Delete, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { index as parentsIndex } from '@/routes/parents';

const DIGIT_WORDS = [
    'ZERO',
    'ONE',
    'TWO',
    'THREE',
    'FOUR',
    'FIVE',
    'SIX',
    'SEVEN',
    'EIGHT',
    'NINE',
] as const;

const KEYPAD = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['', '0', 'backspace'],
] as const;

type ParentalGateDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

function generateChallenge(): number[] {
    return Array.from({ length: 4 }, () => Math.floor(Math.random() * 10));
}

export function ParentalGateDialog({
    open,
    onOpenChange,
}: ParentalGateDialogProps) {
    const [challenge, setChallenge] = useState<number[]>(() =>
        generateChallenge(),
    );
    const [entry, setEntry] = useState<string[]>([]);
    const [hasError, setHasError] = useState(false);
    const [wasOpen, setWasOpen] = useState(open);

    if (open !== wasOpen) {
        setWasOpen(open);

        if (open) {
            setChallenge(generateChallenge());
            setEntry([]);
            setHasError(false);
        }
    }

    const resetAndClose = () => {
        onOpenChange(false);
    };

    const appendDigit = useCallback(
        (digit: string) => {
            setHasError(false);
            setEntry((current) => {
                if (current.length >= 4) {
                    return current;
                }

                const next = [...current, digit];

                if (next.length < 4) {
                    return next;
                }

                const expected = challenge.map(String).join('');
                const actual = next.join('');

                if (actual === expected) {
                    onOpenChange(false);
                    router.visit(parentsIndex.url());

                    return [];
                }

                setHasError(true);
                window.setTimeout(() => {
                    setEntry([]);
                    setHasError(false);
                }, 400);

                return next;
            });
        },
        [challenge, onOpenChange],
    );

    const handleBackspace = useCallback(() => {
        setHasError(false);
        setEntry((current) => current.slice(0, -1));
    }, []);

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key >= '0' && event.key <= '9') {
                event.preventDefault();
                appendDigit(event.key);

                return;
            }

            if (event.key === 'Backspace') {
                event.preventDefault();
                handleBackspace();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, appendDigit, handleBackspace]);

    const challengeLabel = challenge
        .map((digit) => DIGIT_WORDS[digit])
        .join(', ');

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    'gap-0 overflow-hidden rounded-3xl border-0 p-0 sm:max-w-md',
                    '[&>button]:hidden',
                )}
                aria-describedby={undefined}
            >
                <button
                    type="button"
                    onClick={resetAndClose}
                    className="absolute top-4 left-4 z-10 flex size-9 items-center justify-center rounded-full bg-duo-red text-white shadow-[0_2px_0_var(--color-duo-darkred)] transition-all hover:brightness-105 active:translate-y-0.5 active:shadow-none"
                    aria-label="Close"
                >
                    <X className="size-5" strokeWidth={3} />
                </button>

                <div className="px-6 pt-14 pb-6">
                    <div className="flex flex-col items-center gap-5">
                        <div className="text-center">
                            <DialogTitle className="text-2xl font-black text-duo-blue">
                                Grown-Ups only
                            </DialogTitle>
                            <DialogDescription className="mt-1 text-sm font-medium text-duo-textlight">
                                We need to be sure that you are a grown-up.
                            </DialogDescription>
                        </div>

                        <div className="w-full text-center">
                            <p className="text-sm font-medium text-duo-textlight">
                                To access, please enter the numbers
                            </p>
                            <p className="mt-2 text-lg font-black tracking-wide text-duo-blue uppercase">
                                {challengeLabel}
                            </p>
                        </div>

                        <div
                            className={cn(
                                'flex items-center justify-center gap-3',
                                hasError && 'animate-pulse',
                            )}
                            aria-live="polite"
                        >
                            {Array.from({ length: 4 }).map((_, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        'flex size-12 items-center justify-center rounded-xl border-2 border-dashed text-xl font-black',
                                        hasError
                                            ? 'border-duo-red text-duo-red'
                                            : 'border-duo-shadow text-duo-text',
                                        entry[index]
                                            ? 'border-solid border-duo-blue bg-duo-surface'
                                            : 'bg-white',
                                    )}
                                >
                                    {entry[index] ?? ''}
                                </div>
                            ))}
                        </div>

                        <div className="grid w-full max-w-xs grid-cols-3 gap-2">
                            {KEYPAD.flat().map((key, index) => {
                                if (key === '') {
                                    return <div key={`empty-${index}`} />;
                                }

                                if (key === 'backspace') {
                                    return (
                                        <Button
                                            key="backspace"
                                            type="button"
                                            variant="ghost"
                                            className="h-14 rounded-2xl text-duo-textlight hover:bg-duo-surface"
                                            onClick={handleBackspace}
                                            aria-label="Backspace"
                                        >
                                            <Delete className="size-6" />
                                        </Button>
                                    );
                                }

                                return (
                                    <Button
                                        key={key}
                                        type="button"
                                        variant="ghost"
                                        className="h-14 rounded-2xl text-2xl font-bold text-duo-textlight hover:bg-duo-surface hover:text-duo-text"
                                        onClick={() => appendDigit(key)}
                                    >
                                        {key}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
