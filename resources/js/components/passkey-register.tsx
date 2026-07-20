import { usePasskeyRegister } from '@laravel/passkeys/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
    onSuccess: () => void;
};

export default function PasskeyRegistration({ onSuccess }: Props) {
    const [name, setName] = useState(() => {
        const ua = navigator.userAgent;

        const browser = ['Chrome', 'Firefox', 'Safari', 'Edge', 'Opera'].find(
            (browser) => new RegExp(browser).test(ua),
        );

        const os = ['iPhone', 'iPad', 'Android', 'Mac', 'Windows'].find((os) =>
            new RegExp(os).test(ua),
        );

        return [browser, os].filter(Boolean).join(' on ') || '';
    });

    const [showForm, setShowForm] = useState(false);
    const { register, isLoading, error, isSupported } = usePasskeyRegister({
        onSuccess: () => {
            setName('');
            setShowForm(false);
            onSuccess();
        },
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!name.trim()) {
            return;
        }

        await register(name);
    };

    const handleCancel = () => {
        setShowForm(false);
        setName('');
    };

    if (!isSupported) {
        return (
            <div className="text-sm font-medium text-duo-textlight">
                Passkeys are not supported in this browser.
            </div>
        );
    }

    if (!showForm) {
        return (
            <button
                type="button"
                className="btn-duo-outline w-fit"
                onClick={() => setShowForm(true)}
            >
                Add passkey
            </button>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border-2 border-duo-border bg-duo-surface p-4"
        >
            <div className="grid gap-2">
                <Label
                    htmlFor="passkey-name"
                    className="font-bold text-duo-text"
                >
                    Passkey name
                </Label>
                <Input
                    id="passkey-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., MacBook Pro, iPhone"
                    className="mt-1 block w-full"
                    autoFocus
                />
                <p className="text-xs font-medium text-duo-textlight">
                    A name helps you identify this passkey later.
                </p>
            </div>

            {error && <InputError message={error} />}

            <div className="flex gap-2">
                <button
                    type="submit"
                    disabled={isLoading || !name.trim()}
                    className="btn-duo-green disabled:pointer-events-none disabled:opacity-60"
                >
                    {isLoading ? 'Registering...' : 'Register passkey'}
                </button>
                <button
                    type="button"
                    className="btn-duo-outline"
                    onClick={handleCancel}
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}
