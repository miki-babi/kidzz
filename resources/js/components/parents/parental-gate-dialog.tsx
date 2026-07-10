import { useEffect, useState } from 'react';
import { Delete, X } from 'lucide-react';
import { ParentDestinationChooser } from '@/components/parents/parent-destination-chooser';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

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

type Step = 'gate' | 'chooser';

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
    const [step, setStep] = useState<Step>('gate');
    const [challenge, setChallenge] = useState<number[]>(() =>
        generateChallenge(),
    );
    const [entry, setEntry] = useState<string[]>([]);
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        if (!open) {
            return;
        }

        setStep('gate');
        setChallenge(generateChallenge());
        setEntry([]);
        setHasError(false);
    }, [open]);

    const resetAndClose = () => {
        onOpenChange(false);
    };

    const appendDigit = (digit: string) => {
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
                setStep('chooser');
                return [];
            }

            setHasError(true);
            window.setTimeout(() => {
                setEntry([]);
                setHasError(false);
            }, 400);

            return next;
        });
    };

    const handleBackspace = () => {
        setHasError(false);
        setEntry((current) => current.slice(0, -1));
    };

    useEffect(() => {
        if (!open || step !== 'gate') {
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
    }, [open, step, challenge]);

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
                    className="absolute top-4 left-4 z-10 flex size-9 items-center justify-center rounded-full bg-[#FF4B4B] text-white shadow-[0_2px_0_#EA2B2B] transition-all hover:brightness-105 active:translate-y-0.5 active:shadow-none"
                    aria-label="Close"
                >
                    <X className="size-5" strokeWidth={3} />
                </button>

                <div className="px-6 pt-14 pb-6">
                    {step === 'gate' ? (
                        <div className="flex flex-col items-center gap-5">
                            <div className="text-center">
                                <DialogTitle className="text-2xl font-black text-[#1CB0F6]">
                                    Grown-Ups only
                                </DialogTitle>
                                <DialogDescription className="mt-1 text-sm font-medium text-[#777777]">
                                    We need to be sure that you are a grown-up.
                                </DialogDescription>
                            </div>

                            <div className="w-full text-center">
                                <p className="text-sm font-medium text-[#777777]">
                                    To access, please enter the numbers
                                </p>
                                <p className="mt-2 text-lg font-black tracking-wide text-[#1CB0F6] uppercase">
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
                                                ? 'border-[#FF4B4B] text-[#FF4B4B]'
                                                : 'border-[#C4C4C4] text-[#3C3C3C]',
                                            entry[index]
                                                ? 'border-solid border-[#1CB0F6] bg-[#F7FBFF]'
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
                                        return (
                                            <div key={`empty-${index}`} />
                                        );
                                    }

                                    if (key === 'backspace') {
                                        return (
                                            <Button
                                                key="backspace"
                                                type="button"
                                                variant="ghost"
                                                className="h-14 rounded-2xl text-[#777777] hover:bg-[#F0F0F0]"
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
                                            className="h-14 rounded-2xl text-2xl font-bold text-[#AFAFAF] hover:bg-[#F0F0F0] hover:text-[#3C3C3C]"
                                            onClick={() => appendDigit(key)}
                                        >
                                            {key}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        <ParentDestinationChooser
                            onNavigate={resetAndClose}
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
